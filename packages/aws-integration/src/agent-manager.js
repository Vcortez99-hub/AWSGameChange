"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentManager = void 0;
const events_1 = require("events");
const security_agent_js_1 = require("./security-agent.js");
const cost_agent_js_1 = require("./cost-agent.js");
const performance_agent_js_1 = require("./performance-agent.js");
const compliance_agent_js_1 = require("./compliance-agent.js");
class AgentManager extends events_1.EventEmitter {
    tasks = new Map();
    runningTasks = new Set();
    workers = new Map();
    config;
    healthCheckInterval;
    metrics = {
        pendingTasks: 0,
        runningTasks: 0,
        completedTasks: 0,
        failedTasks: 0,
        averageExecutionTime: 0,
        throughput: 0,
    };
    // Agent instances
    securityAgent;
    costAgent;
    performanceAgent;
    complianceAgent;
    constructor(config) {
        super();
        this.config = config;
        // Initialize agents
        this.securityAgent = new security_agent_js_1.SecurityAgent();
        this.costAgent = new cost_agent_js_1.CostAgent();
        this.performanceAgent = new performance_agent_js_1.PerformanceAgent();
        this.complianceAgent = new compliance_agent_js_1.ComplianceAgent();
        this.initializeWorkers();
        this.startHealthCheck();
    }
    initializeWorkers() {
        for (let i = 0; i < this.config.maxConcurrentTasks; i++) {
            const workerId = `worker-${i}`;
            const worker = new Worker(workerId, this);
            this.workers.set(workerId, worker);
        }
    }
    startHealthCheck() {
        this.healthCheckInterval = setInterval(() => {
            this.performHealthCheck();
        }, this.config.healthCheckInterval);
    }
    performHealthCheck() {
        const now = new Date();
        const components = {};
        // Check worker health
        for (const [workerId, worker] of this.workers) {
            components[workerId] = {
                status: worker.isHealthy() ? 'healthy' : 'unhealthy',
                lastCheck: now,
                message: worker.getStatus(),
            };
        }
        // Check agent health
        components.securityAgent = {
            status: 'healthy',
            lastCheck: now,
        };
        components.costAgent = {
            status: 'healthy',
            lastCheck: now,
        };
        components.performanceAgent = {
            status: 'healthy',
            lastCheck: now,
        };
        components.complianceAgent = {
            status: 'healthy',
            lastCheck: now,
        };
        const overallStatus = {
            status: Object.values(components).every((c) => c.status === 'healthy')
                ? 'healthy'
                : 'degraded',
            timestamp: now,
            components,
            metrics: this.getMetrics(),
        };
        this.emit('health-check', overallStatus);
    }
    async submitTask(task) {
        task.status = 'pending';
        task.progress = 0;
        this.tasks.set(task.id, task);
        this.metrics.pendingTasks++;
        this.emitEvent('task.created', { task });
        // Try to assign to available worker
        await this.assignTaskToWorker(task);
        return task.id;
    }
    async assignTaskToWorker(task) {
        const availableWorker = this.findAvailableWorker();
        if (availableWorker) {
            await availableWorker.executeTask(task);
        }
        // If no worker available, task remains in pending state
    }
    findAvailableWorker() {
        for (const worker of this.workers.values()) {
            if (worker.isAvailable()) {
                return worker;
            }
        }
        return null;
    }
    async cancelTask(taskId) {
        const task = this.tasks.get(taskId);
        if (!task) {
            return false;
        }
        if (task.status === 'running') {
            // Find worker executing this task and cancel it
            for (const worker of this.workers.values()) {
                if (worker.getCurrentTaskId() === taskId) {
                    await worker.cancelCurrentTask();
                    break;
                }
            }
        }
        task.status = 'cancelled';
        task.endTime = new Date();
        this.emitEvent('task.cancelled', { task });
        return true;
    }
    getTask(taskId) {
        return this.tasks.get(taskId);
    }
    getAllTasks() {
        return Array.from(this.tasks.values());
    }
    getPendingTasks() {
        return Array.from(this.tasks.values()).filter(task => task.status === 'pending');
    }
    getRunningTasks() {
        return Array.from(this.tasks.values()).filter(task => task.status === 'running');
    }
    getMetrics() {
        const allTasks = Array.from(this.tasks.values());
        this.metrics.pendingTasks = allTasks.filter(t => t.status === 'pending').length;
        this.metrics.runningTasks = allTasks.filter(t => t.status === 'running').length;
        this.metrics.completedTasks = allTasks.filter(t => t.status === 'completed').length;
        this.metrics.failedTasks = allTasks.filter(t => t.status === 'failed').length;
        // Calculate average execution time
        const completedTasks = allTasks.filter(t => t.status === 'completed' && t.startTime && t.endTime);
        if (completedTasks.length > 0) {
            const totalTime = completedTasks.reduce((sum, task) => {
                return sum + (task.endTime.getTime() - task.startTime.getTime());
            }, 0);
            this.metrics.averageExecutionTime = totalTime / completedTasks.length;
        }
        return { ...this.metrics };
    }
    getHealthStatus() {
        const now = new Date();
        const components = {};
        for (const [workerId, worker] of this.workers) {
            components[workerId] = {
                status: worker.isHealthy() ? 'healthy' : 'unhealthy',
                lastCheck: now,
                message: worker.getStatus(),
            };
        }
        return {
            status: Object.values(components).every((c) => c.status === 'healthy')
                ? 'healthy'
                : 'degraded',
            timestamp: now,
            components,
            metrics: this.getMetrics(),
        };
    }
    emitEvent(type, data) {
        const event = {
            id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: type,
            timestamp: new Date(),
            data,
        };
        this.emit('system-event', event);
    }
    // Agent execution methods
    async executeSecurityAssessment(accountId, regions) {
        return await this.securityAgent.assess(accountId, regions);
    }
    async executeCostAssessment(accountId, regions) {
        return await this.costAgent.assess(accountId, regions);
    }
    async executePerformanceAssessment(accountId, regions) {
        return await this.performanceAgent.assess(accountId, regions);
    }
    async executeComplianceAssessment(accountId, regions) {
        return await this.complianceAgent.assess(accountId, regions);
    }
    async shutdown() {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
        }
        // Cancel all running tasks
        const runningTasks = this.getRunningTasks();
        await Promise.all(runningTasks.map(task => this.cancelTask(task.id)));
        // Shutdown all workers
        await Promise.all(Array.from(this.workers.values()).map(worker => worker.shutdown()));
        this.removeAllListeners();
    }
}
exports.AgentManager = AgentManager;
class Worker {
    id;
    manager;
    currentTask;
    isRunning = false;
    lastActivity = new Date();
    constructor(id, manager) {
        this.id = id;
        this.manager = manager;
    }
    async executeTask(task) {
        if (this.isRunning) {
            throw new Error(`Worker ${this.id} is already running a task`);
        }
        this.currentTask = task;
        this.isRunning = true;
        this.lastActivity = new Date();
        task.status = 'running';
        task.startTime = new Date();
        task.progress = 0;
        try {
            const result = await this.runAssessment(task);
            task.status = 'completed';
            task.progress = 100;
            task.endTime = new Date();
            this.manager.emit('task-completed', { task, result });
        }
        catch (error) {
            task.status = 'failed';
            task.error = error instanceof Error ? error.message : String(error);
            task.endTime = new Date();
            this.manager.emit('task-failed', { task, error });
        }
        finally {
            this.currentTask = undefined;
            this.isRunning = false;
            this.lastActivity = new Date();
        }
    }
    async runAssessment(task) {
        const results = [];
        const regions = task.regions || ['us-east-1'];
        // Update progress as we execute different agents
        let completedAgents = 0;
        const totalAgents = this.getAgentCount(task.type);
        if (task.type === 'security' || task.type === 'full') {
            const securityResult = await this.manager.executeSecurityAssessment(task.accountId, regions);
            results.push(securityResult);
            completedAgents++;
            task.progress = (completedAgents / totalAgents) * 100;
        }
        if (task.type === 'cost' || task.type === 'full') {
            const costResult = await this.manager.executeCostAssessment(task.accountId, regions);
            results.push(costResult);
            completedAgents++;
            task.progress = (completedAgents / totalAgents) * 100;
        }
        if (task.type === 'performance' || task.type === 'full') {
            const performanceResult = await this.manager.executePerformanceAssessment(task.accountId, regions);
            results.push(performanceResult);
            completedAgents++;
            task.progress = (completedAgents / totalAgents) * 100;
        }
        if (task.type === 'compliance' || task.type === 'full') {
            const complianceResult = await this.manager.executeComplianceAssessment(task.accountId, regions);
            results.push(complianceResult);
            completedAgents++;
            task.progress = (completedAgents / totalAgents) * 100;
        }
        // Combine results
        const allFindings = results.flatMap(r => r.findings);
        const allRecommendations = results.flatMap(r => r.recommendations);
        const summary = {
            totalResources: results.reduce((sum, r) => sum + (r.metadata?.totalResources || 0), 0),
            totalFindings: allFindings.length,
            criticalFindings: allFindings.filter(f => f.severity === 'critical').length,
            highFindings: allFindings.filter(f => f.severity === 'high').length,
            mediumFindings: allFindings.filter(f => f.severity === 'medium').length,
            lowFindings: allFindings.filter(f => f.severity === 'low').length,
            score: this.calculateOverallScore(allFindings),
        };
        return {
            taskId: task.id,
            accountId: task.accountId,
            type: task.type,
            timestamp: new Date(),
            summary,
            findings: allFindings,
            recommendations: allRecommendations,
            metadata: {
                executionTime: Date.now() - (task.startTime?.getTime() || Date.now()),
                agentResults: results,
            },
        };
    }
    getAgentCount(taskType) {
        switch (taskType) {
            case 'full': return 4;
            case 'security':
            case 'cost':
            case 'performance':
            case 'compliance':
                return 1;
            default:
                return 1;
        }
    }
    calculateOverallScore(findings) {
        if (findings.length === 0)
            return 100;
        const weights = { critical: 10, high: 5, medium: 2, low: 1 };
        const totalWeight = findings.reduce((sum, finding) => {
            return sum + (weights[finding.severity] || 1);
        }, 0);
        // Score decreases based on weighted findings
        const maxPossibleWeight = findings.length * weights.critical;
        return Math.max(0, Math.round(100 - (totalWeight / maxPossibleWeight) * 100));
    }
    async cancelCurrentTask() {
        if (this.currentTask) {
            this.currentTask.status = 'cancelled';
            this.currentTask.endTime = new Date();
            this.currentTask = undefined;
            this.isRunning = false;
        }
    }
    isAvailable() {
        return !this.isRunning;
    }
    isHealthy() {
        const now = new Date();
        const timeSinceLastActivity = now.getTime() - this.lastActivity.getTime();
        // Consider unhealthy if no activity for more than 5 minutes
        return timeSinceLastActivity < 5 * 60 * 1000;
    }
    getCurrentTaskId() {
        return this.currentTask?.id;
    }
    getStatus() {
        if (this.isRunning && this.currentTask) {
            return `Running task ${this.currentTask.id} (${this.currentTask.progress.toFixed(1)}%)`;
        }
        return 'Available';
    }
    async shutdown() {
        if (this.currentTask) {
            await this.cancelCurrentTask();
        }
    }
}
//# sourceMappingURL=agent-manager.js.map