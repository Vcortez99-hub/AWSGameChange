"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostAnalysisEngine = void 0;
const openai_1 = __importDefault(require("openai"));
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const winston_1 = require("winston");
class CostAnalysisEngine {
    openai;
    anthropic;
    logger;
    provider;
    constructor(provider) {
        this.provider = provider;
        this.logger = (0, winston_1.createLogger)({
            level: 'info',
            format: winston_1.format.combine(winston_1.format.timestamp(), winston_1.format.errors({ stack: true }), winston_1.format.json()),
            transports: [
                new winston_1.transports.File({ filename: 'cost-analysis.log' }),
                new winston_1.transports.Console()
            ],
        });
        this.initializeAIProvider();
    }
    initializeAIProvider() {
        switch (this.provider.name) {
            case 'openai':
                this.openai = new openai_1.default({
                    apiKey: this.provider.apiKey,
                });
                break;
            case 'anthropic':
                this.anthropic = new sdk_1.default({
                    apiKey: this.provider.apiKey,
                });
                break;
            default:
                throw new Error(`Unsupported AI provider: ${this.provider.name}`);
        }
    }
    async analyzeCosts(costData) {
        try {
            this.logger.info('Starting cost analysis', {
                totalCost: costData.totalCost,
                servicesCount: costData.services.length
            });
            const prompt = this.buildAnalysisPrompt(costData);
            const aiResponse = await this.callAI(prompt);
            const analysis = this.parseAIResponse(aiResponse);
            // Enrich analysis with additional insights
            const enrichedAnalysis = await this.enrichAnalysis(analysis, costData);
            this.logger.info('Cost analysis completed', {
                insightsCount: enrichedAnalysis.insights.length,
                recommendationsCount: enrichedAnalysis.recommendations.length
            });
            return enrichedAnalysis;
        }
        catch (error) {
            this.logger.error('Cost analysis failed', { error: error.message });
            throw error;
        }
    }
    buildAnalysisPrompt(costData) {
        return `
Você é um especialista em FinOps e otimização de custos AWS. Analise os seguintes dados de custos e forneça insights detalhados:

## DADOS DE CUSTOS
Custo Total: $${costData.totalCost}
Período: ${costData.timeRange.start} até ${costData.timeRange.end}

### Serviços por Custo:
${costData.services.map(service => `- ${service.serviceName}: $${service.cost} (${((service.cost / costData.totalCost) * 100).toFixed(2)}%)`).join('\n')}

### Recomendações AWS Existentes:
${JSON.stringify(costData.recommendations, null, 2)}

### Inventário de Recursos:
${JSON.stringify(costData.inventory, null, 2)}

### Métricas de Uso:
${JSON.stringify(costData.metrics, null, 2)}

## ANÁLISE SOLICITADA
Forneça uma análise estruturada em JSON com:

1. **Summary**: Resumo executivo com custo total, tendência, principais drivers de custo e economia potencial
2. **Insights**: Insights categorizados (cost-optimization, usage-pattern, security, performance) com impacto e recomendações
3. **Recommendations**: Recomendações priorizadas (immediate, short-term, long-term) com economia estimada e nível de esforço
4. **Alerts**: Alertas críticos, avisos e informações sobre recursos afetados

## FOCO ESPECIAL
- Identifique recursos subutilizados ou ociosos
- Analise padrões de uso anômalos
- Sugira otimizações de Reserved Instances e Savings Plans
- Identifique oportunidades de rightsizing
- Detecte configurações de segurança que impactam custos
- Analise eficiência de armazenamento e transferência de dados

Responda APENAS com JSON válido seguindo a estrutura solicitada.
`;
    }
    async callAI(prompt) {
        try {
            if (this.provider.name === 'openai' && this.openai) {
                const response = await this.openai.chat.completions.create({
                    model: this.provider.model || 'gpt-4-turbo-preview',
                    messages: [
                        {
                            role: 'system',
                            content: 'Você é um especialista em FinOps e otimização de custos AWS. Responda sempre em JSON válido.'
                        },
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                    temperature: 0.3,
                    max_tokens: 4000,
                });
                return response.choices[0]?.message?.content || '';
            }
            else if (this.provider.name === 'anthropic' && this.anthropic) {
                const response = await this.anthropic.messages.create({
                    model: this.provider.model || 'claude-3-sonnet-20240229',
                    max_tokens: 4000,
                    temperature: 0.3,
                    messages: [
                        {
                            role: 'user',
                            content: prompt
                        }
                    ],
                });
                return response.content[0]?.type === 'text' ? response.content[0].text : '';
            }
            throw new Error('No AI provider configured');
        }
        catch (error) {
            this.logger.error('AI API call failed', { error: error.message });
            throw error;
        }
    }
    parseAIResponse(response) {
        try {
            // Clean up response to extract JSON
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('No JSON found in AI response');
            }
            const parsed = JSON.parse(jsonMatch[0]);
            // Validate required fields
            if (!parsed.summary || !parsed.insights || !parsed.recommendations || !parsed.alerts) {
                throw new Error('Invalid analysis structure from AI');
            }
            return parsed;
        }
        catch (error) {
            this.logger.error('Failed to parse AI response', { error: error.message, response });
            // Return fallback analysis
            return this.createFallbackAnalysis();
        }
    }
    async enrichAnalysis(analysis, costData) {
        // Add cost trend analysis
        analysis.summary.costTrend = this.analyzeCostTrend(costData);
        // Add automated recommendations based on patterns
        const automatedRecs = this.generateAutomatedRecommendations(costData);
        analysis.recommendations.push(...automatedRecs);
        // Add security-related cost insights
        const securityInsights = this.analyzeSecurityCosts(costData);
        analysis.insights.push(...securityInsights);
        // Sort recommendations by potential savings
        analysis.recommendations.sort((a, b) => b.estimatedSavings - a.estimatedSavings);
        return analysis;
    }
    analyzeCostTrend(costData) {
        // Simple trend analysis - in real implementation, compare with historical data
        const avgDailyCost = costData.totalCost / 30; // Assuming 30-day period
        // This would be enhanced with actual historical comparison
        if (avgDailyCost > 1000)
            return 'increasing';
        if (avgDailyCost < 500)
            return 'decreasing';
        return 'stable';
    }
    generateAutomatedRecommendations(costData) {
        const recommendations = [];
        // Check for high EC2 costs
        const ec2Service = costData.services.find(s => s.serviceName.includes('EC2'));
        if (ec2Service && ec2Service.cost > costData.totalCost * 0.3) {
            recommendations.push({
                type: 'immediate',
                priority: 'high',
                action: 'Review EC2 Instance Utilization',
                description: 'EC2 represents a significant portion of your costs. Consider rightsizing or using Reserved Instances.',
                estimatedSavings: ec2Service.cost * 0.2,
                effort: 'medium',
                riskLevel: 'low'
            });
        }
        // Check for storage costs
        const s3Service = costData.services.find(s => s.serviceName.includes('S3'));
        if (s3Service && s3Service.cost > 500) {
            recommendations.push({
                type: 'short-term',
                priority: 'medium',
                action: 'Implement S3 Lifecycle Policies',
                description: 'Optimize S3 storage costs by implementing lifecycle policies for infrequent access data.',
                estimatedSavings: s3Service.cost * 0.15,
                effort: 'low',
                riskLevel: 'low'
            });
        }
        return recommendations;
    }
    analyzeSecurityCosts(costData) {
        const insights = [];
        // Check for potential security-related cost issues
        const cloudTrailCost = costData.services.find(s => s.serviceName.includes('CloudTrail'));
        if (cloudTrailCost && cloudTrailCost.cost > 100) {
            insights.push({
                category: 'security',
                title: 'High CloudTrail Costs Detected',
                description: 'CloudTrail costs are higher than expected. Review log retention and data events configuration.',
                impact: 'medium',
                recommendation: 'Optimize CloudTrail configuration and consider selective logging.',
                estimatedSavings: cloudTrailCost.cost * 0.3
            });
        }
        return insights;
    }
    createFallbackAnalysis() {
        return {
            summary: {
                totalCost: 0,
                costTrend: 'stable',
                topCostDrivers: ['Unknown'],
                potentialSavings: 0
            },
            insights: [{
                    category: 'cost-optimization',
                    title: 'Analysis Error',
                    description: 'Unable to perform detailed analysis. Please check your data and try again.',
                    impact: 'high',
                    recommendation: 'Review cost data quality and AI service configuration.'
                }],
            recommendations: [{
                    type: 'immediate',
                    priority: 'high',
                    action: 'Review Analysis Configuration',
                    description: 'The cost analysis engine encountered an error. Please verify your configuration.',
                    estimatedSavings: 0,
                    effort: 'low',
                    riskLevel: 'low'
                }],
            alerts: [{
                    severity: 'warning',
                    message: 'Cost analysis could not be completed successfully',
                    affectedResources: ['Analysis Engine']
                }]
        };
    }
    async generateReport(analysis, format = 'json') {
        switch (format) {
            case 'markdown':
                return this.generateMarkdownReport(analysis);
            case 'html':
                return this.generateHTMLReport(analysis);
            default:
                return JSON.stringify(analysis, null, 2);
        }
    }
    generateMarkdownReport(analysis) {
        return `
# Relatório de Análise de Custos AWS

## Resumo Executivo
- **Custo Total**: $${analysis.summary.totalCost.toLocaleString()}
- **Tendência**: ${analysis.summary.costTrend}
- **Economia Potencial**: $${analysis.summary.potentialSavings.toLocaleString()}

## Principais Drivers de Custo
${analysis.summary.topCostDrivers.map(driver => `- ${driver}`).join('\n')}

## Insights Principais
${analysis.insights.map(insight => `
### ${insight.title} (${insight.impact.toUpperCase()})
${insight.description}

**Recomendação**: ${insight.recommendation}
${insight.estimatedSavings ? `**Economia Estimada**: $${insight.estimatedSavings.toLocaleString()}` : ''}
`).join('\n')}

## Recomendações Priorizadas
${analysis.recommendations.map((rec, index) => `
### ${index + 1}. ${rec.action} (${rec.priority.toUpperCase()})
${rec.description}

- **Tipo**: ${rec.type}
- **Economia Estimada**: $${rec.estimatedSavings.toLocaleString()}
- **Esforço**: ${rec.effort}
- **Risco**: ${rec.riskLevel}
`).join('\n')}

## Alertas
${analysis.alerts.map(alert => `
### ${alert.severity.toUpperCase()}: ${alert.message}
Recursos Afetados: ${alert.affectedResources.join(', ')}
`).join('\n')}
`;
    }
    generateHTMLReport(analysis) {
        return `
<!DOCTYPE html>
<html>
<head>
    <title>Relatório de Análise de Custos AWS</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .summary { background: #f5f5f5; padding: 20px; border-radius: 5px; }
        .insight { margin: 20px 0; padding: 15px; border-left: 4px solid #007cba; }
        .recommendation { margin: 15px 0; padding: 10px; background: #e8f4f8; }
        .alert { padding: 10px; margin: 10px 0; border-radius: 3px; }
        .critical { background: #ffebee; border-left: 4px solid #f44336; }
        .warning { background: #fff3e0; border-left: 4px solid #ff9800; }
        .info { background: #e3f2fd; border-left: 4px solid #2196f3; }
    </style>
</head>
<body>
    <h1>Relatório de Análise de Custos AWS</h1>
    
    <div class="summary">
        <h2>Resumo Executivo</h2>
        <p><strong>Custo Total:</strong> $${analysis.summary.totalCost.toLocaleString()}</p>
        <p><strong>Tendência:</strong> ${analysis.summary.costTrend}</p>
        <p><strong>Economia Potencial:</strong> $${analysis.summary.potentialSavings.toLocaleString()}</p>
    </div>

    <h2>Insights Principais</h2>
    ${analysis.insights.map(insight => `
        <div class="insight">
            <h3>${insight.title} (${insight.impact.toUpperCase()})</h3>
            <p>${insight.description}</p>
            <p><strong>Recomendação:</strong> ${insight.recommendation}</p>
            ${insight.estimatedSavings ? `<p><strong>Economia Estimada:</strong> $${insight.estimatedSavings.toLocaleString()}</p>` : ''}
        </div>
    `).join('')}

    <h2>Recomendações</h2>
    ${analysis.recommendations.map((rec, index) => `
        <div class="recommendation">
            <h3>${index + 1}. ${rec.action}</h3>
            <p>${rec.description}</p>
            <p><strong>Economia Estimada:</strong> $${rec.estimatedSavings.toLocaleString()}</p>
        </div>
    `).join('')}

    <h2>Alertas</h2>
    ${analysis.alerts.map(alert => `
        <div class="alert ${alert.severity}">
            <strong>${alert.severity.toUpperCase()}:</strong> ${alert.message}
            <br>Recursos Afetados: ${alert.affectedResources.join(', ')}
        </div>
    `).join('')}
</body>
</html>
`;
    }
}
exports.CostAnalysisEngine = CostAnalysisEngine;
//# sourceMappingURL=cost-analysis-engine.js.map