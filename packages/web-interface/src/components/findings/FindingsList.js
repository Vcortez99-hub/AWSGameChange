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
const react_router_dom_1 = require("react-router-dom");
const store_1 = require("../../store");
const findingsSlice_1 = require("../../store/slices/findingsSlice");
const LoadingSpinner_1 = __importDefault(require("../common/LoadingSpinner"));
const FindingsList = () => {
    const navigate = (0, react_router_dom_1.useNavigate)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { findings, loading, error, pagination, stats } = (0, store_1.useAppSelector)((state) => state.findings);
    const [filters, setFilters] = (0, react_1.useState)({
        status: '',
        severity: '',
        assignee: '',
        service: '',
        region: '',
        dateRange: '',
        search: ''
    });
    const [selectedFindings, setSelectedFindings] = (0, react_1.useState)([]);
    const [showBulkActions, setShowBulkActions] = (0, react_1.useState)(false);
    const [sortBy, setSortBy] = (0, react_1.useState)('createdAt');
    const [sortOrder, setSortOrder] = (0, react_1.useState)('desc');
    (0, react_1.useEffect)(() => {
        dispatch((0, findingsSlice_1.fetchFindings)({
            page: 1,
            limit: 20,
            filters,
            sortBy,
            sortOrder
        }));
        dispatch((0, findingsSlice_1.fetchFindingStats)());
    }, [dispatch, filters, sortBy, sortOrder]);
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };
    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        }
        else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };
    const handleSelectFinding = (findingId) => {
        setSelectedFindings(prev => prev.includes(findingId)
            ? prev.filter(id => id !== findingId)
            : [...prev, findingId]);
    };
    const handleSelectAll = () => {
        if (selectedFindings.length === findings.length) {
            setSelectedFindings([]);
        }
        else {
            setSelectedFindings(findings.map(f => f.id));
        }
    };
    const handleBulkAction = async (action, value) => {
        if (selectedFindings.length === 0)
            return;
        try {
            await dispatch((0, findingsSlice_1.bulkUpdateFindings)({
                findingIds: selectedFindings,
                action,
                value
            })).unwrap();
            setSelectedFindings([]);
            setShowBulkActions(false);
            // Refresh findings
            dispatch((0, findingsSlice_1.fetchFindings)({
                page: pagination.currentPage,
                limit: pagination.limit,
                filters,
                sortBy,
                sortOrder
            }));
        }
        catch (error) {
            console.error('Erro na ação em massa:', error);
        }
    };
    const getSeverityColor = (severity) => {
        switch (severity.toLowerCase()) {
            case 'critical': return 'severity-critical';
            case 'high': return 'severity-high';
            case 'medium': return 'severity-medium';
            case 'low': return 'severity-low';
            default: return 'severity-info';
        }
    };
    const getStatusColor = (status) => {
        switch (status.toLowerCase()) {
            case 'open': return 'status-open';
            case 'in_progress': return 'status-in-progress';
            case 'resolved': return 'status-resolved';
            case 'false_positive': return 'status-false-positive';
            default: return 'status-unknown';
        }
    };
    const filteredFindings = (0, react_1.useMemo)(() => {
        return findings.filter(finding => {
            if (filters.search && !finding.title.toLowerCase().includes(filters.search.toLowerCase())) {
                return false;
            }
            return true;
        });
    }, [findings, filters.search]);
    if (loading && findings.length === 0) {
        return <LoadingSpinner_1.default text="Carregando findings..."/>;
    }
    return (<div className="findings-list">
      <div className="page-header">
        <div className="header-content">
          <h1>Findings de Segurança</h1>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-value">{stats?.total || 0}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-item critical">
              <span className="stat-value">{stats?.critical || 0}</span>
              <span className="stat-label">Críticos</span>
            </div>
            <div className="stat-item high">
              <span className="stat-value">{stats?.high || 0}</span>
              <span className="stat-label">Altos</span>
            </div>
            <div className="stat-item open">
              <span className="stat-value">{stats?.open || 0}</span>
              <span className="stat-label">Abertos</span>
            </div>
          </div>
        </div>
      </div>

      {error && (<div className="alert alert-error">
          {error}
        </div>)}

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-row">
          <div className="filter-group">
            <input type="text" placeholder="Buscar findings..." value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} className="search-input"/>
          </div>

          <div className="filter-group">
            <select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
              <option value="">Todos os Status</option>
              <option value="open">Aberto</option>
              <option value="in_progress">Em Progresso</option>
              <option value="resolved">Resolvido</option>
              <option value="false_positive">Falso Positivo</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={filters.severity} onChange={(e) => handleFilterChange('severity', e.target.value)}>
              <option value="">Todas as Severidades</option>
              <option value="critical">Crítica</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={filters.service} onChange={(e) => handleFilterChange('service', e.target.value)}>
              <option value="">Todos os Serviços</option>
              <option value="EC2">EC2</option>
              <option value="S3">S3</option>
              <option value="RDS">RDS</option>
              <option value="IAM">IAM</option>
              <option value="VPC">VPC</option>
            </select>
          </div>

          <div className="filter-group">
            <select value={filters.region} onChange={(e) => handleFilterChange('region', e.target.value)}>
              <option value="">Todas as Regiões</option>
              <option value="us-east-1">us-east-1</option>
              <option value="us-west-2">us-west-2</option>
              <option value="eu-west-1">eu-west-1</option>
              <option value="ap-southeast-1">ap-southeast-1</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedFindings.length > 0 && (<div className="bulk-actions">
          <div className="bulk-info">
            <span>{selectedFindings.length} finding(s) selecionado(s)</span>
          </div>
          <div className="bulk-buttons">
            <button className="btn btn-secondary" onClick={() => handleBulkAction('status', 'resolved')}>
              Marcar como Resolvido
            </button>
            <button className="btn btn-secondary" onClick={() => handleBulkAction('status', 'false_positive')}>
              Marcar como Falso Positivo
            </button>
            <button className="btn btn-secondary" onClick={() => setShowBulkActions(true)}>
              Mais Ações
            </button>
          </div>
        </div>)}

      {/* Findings Table */}
      <div className="findings-table-container">
        <table className="findings-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" checked={selectedFindings.length === findings.length && findings.length > 0} onChange={handleSelectAll}/>
              </th>
              <th className="sortable" onClick={() => handleSort('severity')}>
                Severidade
                {sortBy === 'severity' && (<span className={`sort-icon ${sortOrder}`}>
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>)}
              </th>
              <th className="sortable" onClick={() => handleSort('title')}>
                Título
                {sortBy === 'title' && (<span className={`sort-icon ${sortOrder}`}>
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>)}
              </th>
              <th>Serviço</th>
              <th>Região</th>
              <th>Status</th>
              <th>Responsável</th>
              <th className="sortable" onClick={() => handleSort('createdAt')}>
                Data
                {sortBy === 'createdAt' && (<span className={`sort-icon ${sortOrder}`}>
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>)}
              </th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredFindings.map(finding => (<tr key={finding.id} className="finding-row">
                <td>
                  <input type="checkbox" checked={selectedFindings.includes(finding.id)} onChange={() => handleSelectFinding(finding.id)}/>
                </td>
                <td>
                  <span className={`severity-badge ${getSeverityColor(finding.severity)}`}>
                    {finding.severity}
                  </span>
                </td>
                <td>
                  <div className="finding-title">
                    <button className="link-button" onClick={() => navigate(`/findings/${finding.id}`)}>
                      {finding.title}
                    </button>
                    {finding.description && (<div className="finding-description">
                        {finding.description.substring(0, 100)}...
                      </div>)}
                  </div>
                </td>
                <td>
                  <span className="service-badge">
                    {finding.service}
                  </span>
                </td>
                <td>{finding.region}</td>
                <td>
                  <span className={`status-badge ${getStatusColor(finding.status)}`}>
                    {finding.status}
                  </span>
                </td>
                <td>
                  {finding.assignee ? (<div className="assignee">
                      <span className="assignee-name">{finding.assignee.name}</span>
                    </div>) : (<span className="no-assignee">Não atribuído</span>)}
                </td>
                <td>
                  <div className="date-info">
                    <div>{new Date(finding.createdAt).toLocaleDateString()}</div>
                    <div className="time">
                      {new Date(finding.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-sm btn-secondary" onClick={() => navigate(`/findings/${finding.id}`)}>
                      Ver
                    </button>
                    <div className="dropdown">
                      <button className="btn btn-sm btn-secondary dropdown-toggle">
                        ⋮
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleBulkAction('assign', 'current-user')}>
                          Atribuir a mim
                        </button>
                        <button onClick={() => handleBulkAction('status', 'in_progress')}>
                          Marcar em progresso
                        </button>
                        <button onClick={() => handleBulkAction('status', 'resolved')}>
                          Marcar como resolvido
                        </button>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>))}
          </tbody>
        </table>

        {filteredFindings.length === 0 && !loading && (<div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>Nenhum finding encontrado</h3>
            <p>Tente ajustar os filtros ou execute uma nova avaliação.</p>
          </div>)}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (<div className="pagination">
          <button className="btn btn-secondary" disabled={pagination.currentPage === 1} onClick={() => dispatch((0, findingsSlice_1.fetchFindings)({
                page: pagination.currentPage - 1,
                limit: pagination.limit,
                filters,
                sortBy,
                sortOrder
            }))}>
            Anterior
          </button>
          
          <span className="pagination-info">
            Página {pagination.currentPage} de {pagination.totalPages}
          </span>
          
          <button className="btn btn-secondary" disabled={pagination.currentPage === pagination.totalPages} onClick={() => dispatch((0, findingsSlice_1.fetchFindings)({
                page: pagination.currentPage + 1,
                limit: pagination.limit,
                filters,
                sortBy,
                sortOrder
            }))}>
            Próxima
          </button>
        </div>)}

      {loading && (<div className="loading-overlay">
          <LoadingSpinner_1.default text="Carregando findings..."/>
        </div>)}
    </div>);
};
exports.default = FindingsList;
//# sourceMappingURL=FindingsList.js.map