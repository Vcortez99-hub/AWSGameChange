"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const store_1 = require("../store");
const analyticsSlice_1 = require("../store/slices/analyticsSlice");
const LoadingSpinner_1 = __importDefault(require("../components/common/LoadingSpinner"));
const Analytics = () => {
    const dispatch = (0, store_1.useAppDispatch)();
    const { overview, trends, compliance, costs, loading, error } = (0, store_1.useAppSelector)((state) => state.analytics);
    const [selectedPeriod, setSelectedPeriod] = (0, react_1.useState)('30d');
    const [selectedAccount, setSelectedAccount] = (0, react_1.useState)('all');
    const [activeTab, setActiveTab] = (0, react_1.useState)('overview');
    const periods = [
        { value: '7d', label: 'Últimos 7 dias' },
        { value: '30d', label: 'Últimos 30 dias' },
        { value: '90d', label: 'Últimos 90 dias' },
        { value: '1y', label: 'Último ano' }
    ];
    const tabs = [
        { id: 'overview', label: 'Visão Geral', icon: '📊' },
        { id: 'security', label: 'Segurança', icon: '🛡️' },
        { id: 'compliance', label: 'Compliance', icon: '✅' },
        { id: 'costs', label: 'Custos', icon: '💰' },
        { id: 'performance', label: 'Performance', icon: '⚡' }
    ];
    (0, react_1.useEffect)(() => {
        const fetchData = async () => {
            await Promise.all([
                dispatch((0, analyticsSlice_1.fetchAnalytics)({ period: selectedPeriod, account: selectedAccount })),
                dispatch((0, analyticsSlice_1.fetchTrendData)({ period: selectedPeriod, account: selectedAccount })),
                dispatch((0, analyticsSlice_1.fetchComplianceMetrics)({ period: selectedPeriod, account: selectedAccount })),
                dispatch((0, analyticsSlice_1.fetchCostAnalytics)({ period: selectedPeriod, account: selectedAccount }))
            ]);
        };
        fetchData();
    }, [dispatch, selectedPeriod, selectedAccount]);
    const getMetricCards = () => {
        if (!overview)
            return [];
        return [
            {
                title: 'Total de Findings',
                value: overview.totalFindings,
                change: overview.findingsChange,
                changeType: overview.findingsChange > 0 ? 'increase' : 'decrease',
                icon: '🔍',
                color: 'blue'
            },
            {
                title: 'Findings Críticos',
                value: overview.criticalFindings,
                change: overview.criticalChange,
                changeType: overview.criticalChange > 0 ? 'increase' : 'decrease',
                icon: '🚨',
                color: 'red'
            },
            {
                title: 'Taxa de Compliance',
                value: `${overview.complianceRate}%`,
                change: overview.complianceChange,
                changeType: overview.complianceChange > 0 ? 'increase' : 'decrease',
                icon: '✅',
                color: 'green'
            },
            {
                title: 'Custo Mensal',
                value: `$${overview.monthlyCost?.toLocaleString()}`,
                change: overview.costChange,
                changeType: overview.costChange > 0 ? 'increase' : 'decrease',
                icon: '💰',
                color: 'yellow'
            },
            {
                title: 'Contas Monitoradas',
                value: overview.accountsCount,
                change: overview.accountsChange,
                changeType: overview.accountsChange > 0 ? 'increase' : 'neutral',
                icon: '🏢',
                color: 'purple'
            },
            {
                title: 'Avaliações Ativas',
                value: overview.activeAssessments,
                change: overview.assessmentsChange,
                changeType: overview.assessmentsChange > 0 ? 'increase' : 'decrease',
                icon: '📋',
                color: 'indigo'
            }
        ];
    };
    const renderChart = (data, type = 'line') => {
        // Simplified chart rendering - in a real app, you'd use a library like Chart.js or Recharts
        return (<div className="chart-placeholder">
        <div className="chart-type">{type.toUpperCase()} Chart</div>
        <div className="chart-data">
          {data.datasets.map((dataset, index) => (<div key={index} className="dataset">
              <strong>{dataset.label}:</strong>
              <span>{dataset.data.join(', ')}</span>
            </div>))}
        </div>
      </div>);
    };
    const renderOverviewTab = () => (<div className="analytics-overview">
      {/* Metric Cards */}
      <div className="metrics-grid">
        {getMetricCards().map((metric, index) => (<div key={index} className={`metric-card ${metric.color}`}>
            <div className="metric-header">
              <span className="metric-icon">{metric.icon}</span>
              <span className="metric-title">{metric.title}</span>
            </div>
            <div className="metric-value">{metric.value}</div>
            <div className={`metric-change ${metric.changeType}`}>
              <span className="change-icon">
                {metric.changeType === 'increase' ? '↗️' :
                metric.changeType === 'decrease' ? '↘️' : '➡️'}
              </span>
              <span className="change-value">
                {Math.abs(metric.change)}% vs período anterior
              </span>
            </div>
          </div>))}
      </div>

      {/* Trends Charts */}
      <div className="charts-section">
        <div className="chart-container">
          <div className="chart-header">
            <h3>Tendência de Findings</h3>
            <div className="chart-legend">
              <span className="legend-item critical">Críticos</span>
              <span className="legend-item high">Altos</span>
              <span className="legend-item medium">Médios</span>
              <span className="legend-item low">Baixos</span>
            </div>
          </div>
          {trends?.findingsTrend && renderChart(trends.findingsTrend, 'line')}
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>Distribuição por Severidade</h3>
          </div>
          {trends?.severityDistribution && renderChart(trends.severityDistribution, 'doughnut')}
        </div>
      </div>

      {/* Top Issues */}
      <div className="top-issues-section">
        <div className="section-header">
          <h3>Principais Problemas</h3>
          <button className="btn btn-secondary btn-sm">Ver todos</button>
        </div>
        <div className="issues-list">
          {overview?.topIssues?.map((issue, index) => (<div key={index} className="issue-item">
              <div className="issue-info">
                <div className="issue-title">{issue.title}</div>
                <div className="issue-meta">
                  <span className={`severity-badge ${issue.severity}`}>
                    {issue.severity}
                  </span>
                  <span className="issue-count">{issue.count} ocorrências</span>
                  <span className="issue-service">{issue.service}</span>
                </div>
              </div>
              <div className="issue-trend">
                <span className={`trend-indicator ${issue.trend}`}>
                  {issue.trend === 'up' ? '📈' : issue.trend === 'down' ? '📉' : '➡️'}
                </span>
              </div>
            </div>))}
        </div>
      </div>
    </div>);
    const renderSecurityTab = () => (<div className="analytics-security">
      <div className="security-metrics">
        <div className="metric-card red">
          <div className="metric-header">
            <span className="metric-icon">🚨</span>
            <span className="metric-title">Vulnerabilidades Críticas</span>
          </div>
          <div className="metric-value">{overview?.security?.criticalVulns || 0}</div>
        </div>

        <div className="metric-card orange">
          <div className="metric-header">
            <span className="metric-icon">⚠️</span>
            <span className="metric-title">Configurações Inseguras</span>
          </div>
          <div className="metric-value">{overview?.security?.insecureConfigs || 0}</div>
        </div>

        <div className="metric-card yellow">
          <div className="metric-header">
            <span className="metric-icon">🔐</span>
            <span className="metric-title">Problemas de Acesso</span>
          </div>
          <div className="metric-value">{overview?.security?.accessIssues || 0}</div>
        </div>

        <div className="metric-card blue">
          <div className="metric-header">
            <span className="metric-icon">🔍</span>
            <span className="metric-title">Logs de Auditoria</span>
          </div>
          <div className="metric-value">{overview?.security?.auditLogs || 0}</div>
        </div>
      </div>

      <div className="security-charts">
        <div className="chart-container">
          <h3>Tipos de Vulnerabilidades</h3>
          {trends?.vulnerabilityTypes && renderChart(trends.vulnerabilityTypes, 'bar')}
        </div>

        <div className="chart-container">
          <h3>Serviços Mais Afetados</h3>
          {trends?.affectedServices && renderChart(trends.affectedServices, 'bar')}
        </div>
      </div>
    </div>);
    const renderComplianceTab = () => (<div className="analytics-compliance">
      <div className="compliance-overview">
        {compliance?.frameworks?.map((framework, index) => (<div key={index} className="framework-card">
            <div className="framework-header">
              <h4>{framework.name}</h4>
              <span className={`compliance-score ${framework.scoreClass}`}>
                {framework.score}%
              </span>
            </div>
            <div className="framework-progress">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${framework.score}%` }}/>
              </div>
            </div>
            <div className="framework-details">
              <span className="detail-item">
                ✅ {framework.passed} Aprovados
              </span>
              <span className="detail-item">
                ❌ {framework.failed} Reprovados
              </span>
              <span className="detail-item">
                ⚠️ {framework.warnings} Avisos
              </span>
            </div>
          </div>))}
      </div>

      <div className="compliance-trends">
        <div className="chart-container">
          <h3>Evolução da Conformidade</h3>
          {compliance?.complianceTrend && renderChart(compliance.complianceTrend, 'line')}
        </div>
      </div>
    </div>);
    const renderCostsTab = () => (<div className="analytics-costs">
      <div className="cost-metrics">
        <div className="metric-card green">
          <div className="metric-header">
            <span className="metric-icon">💰</span>
            <span className="metric-title">Custo Total</span>
          </div>
          <div className="metric-value">${costs?.totalCost?.toLocaleString()}</div>
        </div>

        <div className="metric-card blue">
          <div className="metric-header">
            <span className="metric-icon">📊</span>
            <span className="metric-title">Economia Potencial</span>
          </div>
          <div className="metric-value">${costs?.potentialSavings?.toLocaleString()}</div>
        </div>

        <div className="metric-card purple">
          <div className="metric-header">
            <span className="metric-icon">📈</span>
            <span className="metric-title">Crescimento Mensal</span>
          </div>
          <div className="metric-value">{costs?.monthlyGrowth}%</div>
        </div>
      </div>

      <div className="cost-charts">
        <div className="chart-container">
          <h3>Custos por Serviço</h3>
          {costs?.costsByService && renderChart(costs.costsByService, 'doughnut')}
        </div>

        <div className="chart-container">
          <h3>Tendência de Custos</h3>
          {costs?.costTrend && renderChart(costs.costTrend, 'line')}
        </div>
      </div>

      <div className="cost-recommendations">
        <h3>Recomendações de Otimização</h3>
        <div className="recommendations-list">
          {costs?.recommendations?.map((rec, index) => (<div key={index} className="recommendation-item">
              <div className="rec-icon">{rec.icon}</div>
              <div className="rec-content">
                <h4>{rec.title}</h4>
                <p>{rec.description}</p>
                <div className="rec-savings">
                  Economia estimada: <strong>${rec.savings?.toLocaleString()}/mês</strong>
                </div>
              </div>
              <div className="rec-action">
                <button className="btn btn-primary btn-sm">Aplicar</button>
              </div>
            </div>))}
        </div>
      </div>
    </div>);
    const renderPerformanceTab = () => (<div className="analytics-performance">
      <div className="performance-metrics">
        <div className="metric-card blue">
          <div className="metric-header">
            <span className="metric-icon">⚡</span>
            <span className="metric-title">Tempo de Resposta</span>
          </div>
          <div className="metric-value">{overview?.performance?.responseTime}ms</div>
        </div>

        <div className="metric-card green">
          <div className="metric-header">
            <span className="metric-icon">📊</span>
            <span className="metric-title">Throughput</span>
          </div>
          <div className="metric-value">{overview?.performance?.throughput}/s</div>
        </div>

        <div className="metric-card orange">
          <div className="metric-header">
            <span className="metric-icon">🔥</span>
            <span className="metric-title">CPU Utilização</span>
          </div>
          <div className="metric-value">{overview?.performance?.cpuUsage}%</div>
        </div>

        <div className="metric-card purple">
          <div className="metric-header">
            <span className="metric-icon">💾</span>
            <span className="metric-title">Memória</span>
          </div>
          <div className="metric-value">{overview?.performance?.memoryUsage}%</div>
        </div>
      </div>

      <div className="performance-charts">
        <div className="chart-container">
          <h3>Métricas de Performance</h3>
          {trends?.performanceMetrics && renderChart(trends.performanceMetrics, 'line')}
        </div>
      </div>
    </div>);
    if (loading) {
        return (<div className="analytics-loading">
        <LoadingSpinner_1.default />
        <p>Carregando analytics...</p>
      </div>);
    }
    return (<div className="analytics-page">
      <div className="page-header">
        <div className="header-content">
          <h1>Analytics</h1>
          <p>Insights e métricas detalhadas sobre sua infraestrutura AWS</p>
        </div>

        <div className="header-controls">
          <div className="control-group">
            <label>Período:</label>
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
              {periods.map((period) => (<option key={period.value} value={period.value}>
                  {period.label}
                </option>))}
            </select>
          </div>

          <div className="control-group">
            <label>Conta:</label>
            <select value={selectedAccount} onChange={(e) => setSelectedAccount(e.target.value)}>
              <option value="all">Todas as contas</option>
              {/* Add account options dynamically */}
            </select>
          </div>

          <button className="btn btn-primary">
            📊 Exportar Dados
          </button>
        </div>
      </div>

      <div className="analytics-tabs">
        <div className="tab-nav">
          {tabs.map((tab) => (<button key={tab.id} className={`tab-button ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>))}
        </div>

        <div className="tab-content">
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'security' && renderSecurityTab()}
          {activeTab === 'compliance' && renderComplianceTab()}
          {activeTab === 'costs' && renderCostsTab()}
          {activeTab === 'performance' && renderPerformanceTab()}
        </div>
      </div>

      {error && (<div className="alert alert-error">
          <strong>Erro:</strong> {error}
        </div>)}
    </div>);
};
exports.default = Analytics;
//# sourceMappingURL=Analytics.js.map