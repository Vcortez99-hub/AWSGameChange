"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const winston_1 = require("winston");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const joi_1 = __importDefault(require("joi"));
const cost_analysis_engine_1 = require("../ai/cost-analysis-engine");
const aws_cost_mcp_1 = require("../mcp/aws-cost-mcp");
const app = (0, express_1.default)();
exports.app = app;
const logger = (0, winston_1.createLogger)({
    level: 'info',
    format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.errors({ stack: true }), winston_1.format.json()),
    transports: [
        new winston_1.transports.File({ filename: 'api.log' }),
        new winston_1.transports.Console()
    ],
});
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Request logging
app.use((req, res, next) => {
    logger.info('API Request', {
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    });
    next();
});
// Global error handler
app.use((error, req, res, next) => {
    logger.error('API Error', { error: error.message, stack: error.stack });
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});
// Validation schemas
const awsCredentialsSchema = joi_1.default.object({
    accessKeyId: joi_1.default.string().required(),
    secretAccessKey: joi_1.default.string().required(),
    region: joi_1.default.string().required(),
    sessionToken: joi_1.default.string().optional()
});
const analysisRequestSchema = joi_1.default.object({
    accountId: joi_1.default.string().optional(),
    startDate: joi_1.default.string().isoDate().required(),
    endDate: joi_1.default.string().isoDate().required(),
    granularity: joi_1.default.string().valid('DAILY', 'MONTHLY').default('DAILY'),
    metrics: joi_1.default.array().items(joi_1.default.string()).default(['BlendedCost']),
    groupBy: joi_1.default.array().items(joi_1.default.object({
        type: joi_1.default.string().valid('DIMENSION', 'TAG').required(),
        key: joi_1.default.string().required()
    })).optional(),
    aiProvider: joi_1.default.object({
        name: joi_1.default.string().valid('openai', 'anthropic').required(),
        apiKey: joi_1.default.string().required(),
        model: joi_1.default.string().optional()
    }).required()
});
const clientSchema = joi_1.default.object({
    name: joi_1.default.string().required(),
    email: joi_1.default.string().email().required(),
    awsAccounts: joi_1.default.array().items(joi_1.default.object({
        accountId: joi_1.default.string().required(),
        accountName: joi_1.default.string().required(),
        credentials: awsCredentialsSchema.required()
    })).required()
});
// In-memory storage (replace with database in production)
const clients = new Map();
const analysisResults = new Map();
const activeAnalyses = new Map();
// Authentication middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, error: 'Access token required' });
    }
    jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'default-secret', (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, error: 'Invalid token' });
        }
        req.user = user;
        next();
    });
};
// Routes
// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});
// Authentication
app.post('/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        // Simple authentication (replace with proper user management)
        const user = { id: '1', email, role: 'admin' };
        const token = jsonwebtoken_1.default.sign(user, process.env.JWT_SECRET || 'default-secret', { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: { id: user.id, email: user.email, role: user.role }
        });
    }
    catch (error) {
        logger.error('Login failed', { error: error.message });
        res.status(400).json({ success: false, error: 'Login failed' });
    }
});
// Client management
app.post('/clients', authenticateToken, async (req, res) => {
    try {
        const { error, value } = clientSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
        }
        const clientId = `client_${Date.now()}`;
        const client = {
            id: clientId,
            ...value,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        clients.set(clientId, client);
        logger.info('Client created', { clientId, clientName: client.name });
        res.status(201).json({
            success: true,
            client: {
                id: client.id,
                name: client.name,
                email: client.email,
                awsAccountsCount: client.awsAccounts.length,
                createdAt: client.createdAt
            }
        });
    }
    catch (error) {
        logger.error('Client creation failed', { error: error.message });
        res.status(500).json({ success: false, error: 'Failed to create client' });
    }
});
app.get('/clients', authenticateToken, (req, res) => {
    const clientList = Array.from(clients.values()).map(client => ({
        id: client.id,
        name: client.name,
        email: client.email,
        awsAccountsCount: client.awsAccounts.length,
        createdAt: client.createdAt
    }));
    res.json({
        success: true,
        clients: clientList,
        total: clientList.length
    });
});
app.get('/clients/:clientId', authenticateToken, (req, res) => {
    const client = clients.get(req.params.clientId);
    if (!client) {
        return res.status(404).json({ success: false, error: 'Client not found' });
    }
    res.json({
        success: true,
        client: {
            ...client,
            awsAccounts: client.awsAccounts.map((acc) => ({
                accountId: acc.accountId,
                accountName: acc.accountName
                // Don't expose credentials
            }))
        }
    });
});
// Cost analysis
app.post('/analyze/:clientId', authenticateToken, async (req, res) => {
    try {
        const { error, value } = analysisRequestSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ success: false, error: error.details[0].message });
        }
        const client = clients.get(req.params.clientId);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Client not found' });
        }
        const analysisId = `analysis_${Date.now()}`;
        // Start analysis asynchronously
        setImmediate(async () => {
            try {
                await performCostAnalysis(analysisId, client, value);
            }
            catch (error) {
                logger.error('Analysis failed', { analysisId, error: error.message });
                activeAnalyses.set(analysisId, {
                    status: 'failed',
                    error: error.message,
                    completedAt: new Date().toISOString()
                });
            }
        });
        activeAnalyses.set(analysisId, {
            status: 'running',
            clientId: req.params.clientId,
            startedAt: new Date().toISOString(),
            parameters: value
        });
        res.status(202).json({
            success: true,
            analysisId,
            status: 'started',
            message: 'Cost analysis started. Use GET /analysis/{analysisId} to check status.'
        });
    }
    catch (error) {
        logger.error('Analysis request failed', { error: error.message });
        res.status(500).json({ success: false, error: 'Failed to start analysis' });
    }
});
app.get('/analysis/:analysisId', authenticateToken, (req, res) => {
    const analysis = activeAnalyses.get(req.params.analysisId);
    if (!analysis) {
        return res.status(404).json({ success: false, error: 'Analysis not found' });
    }
    if (analysis.status === 'completed') {
        const result = analysisResults.get(req.params.analysisId);
        return res.json({
            success: true,
            analysis: {
                id: req.params.analysisId,
                status: analysis.status,
                startedAt: analysis.startedAt,
                completedAt: analysis.completedAt,
                result
            }
        });
    }
    res.json({
        success: true,
        analysis: {
            id: req.params.analysisId,
            status: analysis.status,
            startedAt: analysis.startedAt,
            error: analysis.error
        }
    });
});
app.get('/analysis/:analysisId/report', authenticateToken, async (req, res) => {
    try {
        const analysis = activeAnalyses.get(req.params.analysisId);
        if (!analysis || analysis.status !== 'completed') {
            return res.status(404).json({ success: false, error: 'Analysis not found or not completed' });
        }
        const result = analysisResults.get(req.params.analysisId);
        const format = req.query.format || 'json';
        // Create a temporary analysis engine for report generation
        const engine = new cost_analysis_engine_1.CostAnalysisEngine({
            name: 'openai',
            apiKey: 'dummy' // Not needed for report generation
        });
        const report = await engine.generateReport(result, format);
        if (format === 'html') {
            res.setHeader('Content-Type', 'text/html');
        }
        else if (format === 'markdown') {
            res.setHeader('Content-Type', 'text/markdown');
        }
        else {
            res.setHeader('Content-Type', 'application/json');
        }
        res.send(report);
    }
    catch (error) {
        logger.error('Report generation failed', { error: error.message });
        res.status(500).json({ success: false, error: 'Failed to generate report' });
    }
});
// List analyses for a client
app.get('/clients/:clientId/analyses', authenticateToken, (req, res) => {
    const clientAnalyses = Array.from(activeAnalyses.entries())
        .filter(([_, analysis]) => analysis.clientId === req.params.clientId)
        .map(([id, analysis]) => ({
        id,
        status: analysis.status,
        startedAt: analysis.startedAt,
        completedAt: analysis.completedAt,
        error: analysis.error
    }));
    res.json({
        success: true,
        analyses: clientAnalyses,
        total: clientAnalyses.length
    });
});
// Bulk analysis for all client accounts
app.post('/analyze-all/:clientId', authenticateToken, async (req, res) => {
    try {
        const client = clients.get(req.params.clientId);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Client not found' });
        }
        const { aiProvider, ...analysisParams } = req.body;
        const bulkAnalysisId = `bulk_${Date.now()}`;
        const accountAnalyses = [];
        // Start analysis for each AWS account
        for (const account of client.awsAccounts) {
            const analysisId = `analysis_${account.accountId}_${Date.now()}`;
            accountAnalyses.push(analysisId);
            setImmediate(async () => {
                try {
                    await performCostAnalysis(analysisId, {
                        ...client,
                        awsAccounts: [account]
                    }, { ...analysisParams, aiProvider });
                }
                catch (error) {
                    logger.error('Account analysis failed', {
                        analysisId,
                        accountId: account.accountId,
                        error: error.message
                    });
                }
            });
            activeAnalyses.set(analysisId, {
                status: 'running',
                clientId: req.params.clientId,
                accountId: account.accountId,
                bulkAnalysisId,
                startedAt: new Date().toISOString(),
                parameters: analysisParams
            });
        }
        res.status(202).json({
            success: true,
            bulkAnalysisId,
            accountAnalyses,
            message: `Started analysis for ${client.awsAccounts.length} AWS accounts`
        });
    }
    catch (error) {
        logger.error('Bulk analysis failed', { error: error.message });
        res.status(500).json({ success: false, error: 'Failed to start bulk analysis' });
    }
});
// Helper function to perform cost analysis
async function performCostAnalysis(analysisId, client, parameters) {
    const analysis = activeAnalyses.get(analysisId);
    if (!analysis)
        return;
    try {
        logger.info('Starting cost analysis', { analysisId, clientId: client.id });
        // Initialize MCP for each AWS account
        const allCostData = [];
        for (const account of client.awsAccounts) {
            const mcp = new aws_cost_mcp_1.AWSCostMCP(account.credentials);
            // Get cost and usage data
            const costAndUsage = await mcp.getCostAndUsage({
                startDate: parameters.startDate,
                endDate: parameters.endDate,
                granularity: parameters.granularity,
                metrics: parameters.metrics,
                groupBy: parameters.groupBy
            });
            // Get recommendations
            const [reservationRecs, rightsizingRecs, inventory] = await Promise.all([
                mcp.getReservationRecommendations('AmazonEC2').catch(() => null),
                mcp.getRightsizingRecommendations().catch(() => null),
                mcp.getResourceInventory().catch(() => null)
            ]);
            // Process cost data
            const services = costAndUsage.ResultsByTime?.[0]?.Groups?.map((group) => ({
                serviceName: group.Keys?.[0] || 'Unknown',
                cost: parseFloat(group.Metrics?.BlendedCost?.Amount || '0'),
                usage: group.Metrics
            })) || [];
            const totalCost = services.reduce((sum, service) => sum + service.cost, 0);
            allCostData.push({
                totalCost,
                services,
                timeRange: {
                    start: parameters.startDate,
                    end: parameters.endDate
                },
                recommendations: [reservationRecs, rightsizingRecs].filter(Boolean),
                inventory,
                metrics: []
            });
        }
        // Combine data from all accounts
        const combinedCostData = {
            totalCost: allCostData.reduce((sum, data) => sum + data.totalCost, 0),
            services: allCostData.flatMap(data => data.services),
            timeRange: {
                start: parameters.startDate,
                end: parameters.endDate
            },
            recommendations: allCostData.flatMap(data => data.recommendations || []),
            inventory: allCostData.reduce((acc, data) => ({ ...acc, ...data.inventory }), {}),
            metrics: allCostData.flatMap(data => data.metrics || [])
        };
        // Perform AI analysis
        const engine = new cost_analysis_engine_1.CostAnalysisEngine(parameters.aiProvider);
        const analysisResult = await engine.analyzeCosts(combinedCostData);
        // Store results
        analysisResults.set(analysisId, analysisResult);
        activeAnalyses.set(analysisId, {
            ...analysis,
            status: 'completed',
            completedAt: new Date().toISOString()
        });
        logger.info('Cost analysis completed', {
            analysisId,
            totalCost: combinedCostData.totalCost,
            potentialSavings: analysisResult.summary.potentialSavings
        });
    }
    catch (error) {
        logger.error('Cost analysis failed', { analysisId, error: error.message });
        activeAnalyses.set(analysisId, {
            ...analysis,
            status: 'failed',
            error: error.message,
            completedAt: new Date().toISOString()
        });
        throw error;
    }
}
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    logger.info(`Cost Analyzer API server running on port ${PORT}`);
    console.log(`🚀 Cost Analyzer API server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
});
//# sourceMappingURL=cost-analyzer-api.js.map