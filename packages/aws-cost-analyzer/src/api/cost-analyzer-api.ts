import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createLogger, format, transports } from 'winston';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Joi from 'joi';
import { CostAnalysisEngine, AIProvider, CostData } from '../ai/cost-analysis-engine';
import { AWSCostMCP } from '../mcp/aws-cost-mcp';

const app = express();
const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.File({ filename: 'api.log' }),
    new transports.Console()
  ],
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info('API Request', {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Global error handler
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('API Error', { error: error.message, stack: error.stack });
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Validation schemas
const awsCredentialsSchema = Joi.object({
  accessKeyId: Joi.string().required(),
  secretAccessKey: Joi.string().required(),
  region: Joi.string().required(),
  sessionToken: Joi.string().optional()
});

const analysisRequestSchema = Joi.object({
  accountId: Joi.string().optional(),
  startDate: Joi.string().isoDate().required(),
  endDate: Joi.string().isoDate().required(),
  granularity: Joi.string().valid('DAILY', 'MONTHLY').default('DAILY'),
  metrics: Joi.array().items(Joi.string()).default(['BlendedCost']),
  groupBy: Joi.array().items(Joi.object({
    type: Joi.string().valid('DIMENSION', 'TAG').required(),
    key: Joi.string().required()
  })).optional(),
  aiProvider: Joi.object({
    name: Joi.string().valid('openai', 'anthropic').required(),
    apiKey: Joi.string().required(),
    model: Joi.string().optional()
  }).required()
});

const clientSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  awsAccounts: Joi.array().items(Joi.object({
    accountId: Joi.string().required(),
    accountName: Joi.string().required(),
    credentials: awsCredentialsSchema.required()
  })).required()
});

// In-memory storage (replace with database in production)
const clients: Map<string, any> = new Map();
const analysisResults: Map<string, any> = new Map();
const activeAnalyses: Map<string, any> = new Map();

// Authentication middleware
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'default-secret', (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Authentication
app.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    // Simple authentication (replace with proper user management)
    const user = { id: '1', email, role: 'admin' };
    const token = jwt.sign(user, process.env.JWT_SECRET || 'default-secret', { expiresIn: '24h' });
    
    res.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, role: user.role }
    });
  } catch (error) {
    logger.error('Login failed', { error: error.message });
    res.status(400).json({ success: false, error: 'Login failed' });
  }
});

// Client management
app.post('/clients', authenticateToken, async (req: Request, res: Response) => {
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
  } catch (error) {
    logger.error('Client creation failed', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to create client' });
  }
});

app.get('/clients', authenticateToken, (req: Request, res: Response) => {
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

app.get('/clients/:clientId', authenticateToken, (req: Request, res: Response) => {
  const client = clients.get(req.params.clientId);
  if (!client) {
    return res.status(404).json({ success: false, error: 'Client not found' });
  }

  res.json({
    success: true,
    client: {
      ...client,
      awsAccounts: client.awsAccounts.map((acc: any) => ({
        accountId: acc.accountId,
        accountName: acc.accountName
        // Don't expose credentials
      }))
    }
  });
});

// Cost analysis
app.post('/analyze/:clientId', authenticateToken, async (req: Request, res: Response) => {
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
      } catch (error) {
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
  } catch (error) {
    logger.error('Analysis request failed', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to start analysis' });
  }
});

app.get('/analysis/:analysisId', authenticateToken, (req: Request, res: Response) => {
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

app.get('/analysis/:analysisId/report', authenticateToken, async (req: Request, res: Response) => {
  try {
    const analysis = activeAnalyses.get(req.params.analysisId);
    if (!analysis || analysis.status !== 'completed') {
      return res.status(404).json({ success: false, error: 'Analysis not found or not completed' });
    }

    const result = analysisResults.get(req.params.analysisId);
    const format = req.query.format as string || 'json';

    // Create a temporary analysis engine for report generation
    const engine = new CostAnalysisEngine({
      name: 'openai',
      apiKey: 'dummy' // Not needed for report generation
    });

    const report = await engine.generateReport(result, format as any);

    if (format === 'html') {
      res.setHeader('Content-Type', 'text/html');
    } else if (format === 'markdown') {
      res.setHeader('Content-Type', 'text/markdown');
    } else {
      res.setHeader('Content-Type', 'application/json');
    }

    res.send(report);
  } catch (error) {
    logger.error('Report generation failed', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to generate report' });
  }
});

// List analyses for a client
app.get('/clients/:clientId/analyses', authenticateToken, (req: Request, res: Response) => {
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
app.post('/analyze-all/:clientId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const client = clients.get(req.params.clientId);
    if (!client) {
      return res.status(404).json({ success: false, error: 'Client not found' });
    }

    const { aiProvider, ...analysisParams } = req.body;
    const bulkAnalysisId = `bulk_${Date.now()}`;
    const accountAnalyses: string[] = [];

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
        } catch (error) {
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
  } catch (error) {
    logger.error('Bulk analysis failed', { error: error.message });
    res.status(500).json({ success: false, error: 'Failed to start bulk analysis' });
  }
});

// Helper function to perform cost analysis
async function performCostAnalysis(analysisId: string, client: any, parameters: any) {
  const analysis = activeAnalyses.get(analysisId);
  if (!analysis) return;

  try {
    logger.info('Starting cost analysis', { analysisId, clientId: client.id });

    // Initialize MCP for each AWS account
    const allCostData: CostData[] = [];

    for (const account of client.awsAccounts) {
      const mcp = new AWSCostMCP(account.credentials);
      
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
      const services = costAndUsage.ResultsByTime?.[0]?.Groups?.map((group: any) => ({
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
    const combinedCostData: CostData = {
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
    const engine = new CostAnalysisEngine(parameters.aiProvider);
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

  } catch (error) {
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

export { app };