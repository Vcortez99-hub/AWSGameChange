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
const assessmentSlice_1 = require("../../store/slices/assessmentSlice");
const LoadingSpinner_1 = __importDefault(require("../common/LoadingSpinner"));
const AssessmentList = () => {
    const navigate = (0, react_router_dom_1.useNavigate)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { assessments, loading, error, pagination } = (0, store_1.useAppSelector)((state) => state.assessments);
    const [filters, setFilters] = (0, react_1.useState)({
        status: 'all',
        search: '',
        sortBy: 'createdAt',
        sortOrder: 'desc',
    });
    const [selectedAssessments, setSelectedAssessments] = (0, react_1.useState)([]);
    const [showDeleteModal, setShowDeleteModal] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        dispatch((0, assessmentSlice_1.fetchAssessments)({
            page: 1,
            limit: 20,
            status: filters.status !== 'all' ? filters.status : undefined,
            search: filters.search || undefined,
            sortBy: filters.sortBy,
            sortOrder: filters.sortOrder,
        }));
    }, [dispatch, filters]);
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    const handleSelectAssessment = (assessmentId) => {
        setSelectedAssessments(prev => prev.includes(assessmentId)
            ? prev.filter(id => id !== assessmentId)
            : [...prev, assessmentId]);
    };
    const handleSelectAll = () => {
        if (selectedAssessments.length === assessments.length) {
            setSelectedAssessments([]);
        }
        else {
            setSelectedAssessments(assessments.map(a => a.id));
        }
    };
    const handleDeleteSelected = async () => {
        for (const assessmentId of selectedAssessments) {
            await dispatch((0, assessmentSlice_1.deleteAssessment)(assessmentId));
        }
        setSelectedAssessments([]);
        setShowDeleteModal(false);
    };
    const handleCancelAssessment = async (assessmentId) => {
        await dispatch((0, assessmentSlice_1.cancelAssessment)(assessmentId));
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'status-completed';
            case 'running': return 'status-running';
            case 'pending': return 'status-pending';
            case 'failed': return 'status-failed';
            case 'cancelled': return 'status-cancelled';
            default: return 'status-unknown';
        }
    };
    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed': return 'Concluída';
            case 'running': return 'Em Execução';
            case 'pending': return 'Pendente';
            case 'failed': return 'Falhou';
            case 'cancelled': return 'Cancelada';
            default: return status;
        }
    };
    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };
    const getScoreColor = (score) => {
        if (score >= 80)
            return 'score-good';
        if (score >= 60)
            return 'score-warning';
        return 'score-danger';
    };
    if (loading && assessments.length === 0) {
        return (<div className="assessment-list-loading">
        <LoadingSpinner_1.default size="large" text="Carregando avaliações..."/>
      </div>);
    }
    return (<div className="assessment-list">
      {/* Header */}
      <div className="assessment-list-header">
        <div className="header-title">
          <h1>Avaliações</h1>
          <p>Gerencie e monitore suas avaliações de segurança AWS</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/assessments/new')} className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Nova Avaliação
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="assessment-filters">
        <div className="filter-group">
          <label htmlFor="search">Buscar:</label>
          <input id="search" type="text" placeholder="Nome da avaliação..." value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} className="filter-input"/>
        </div>

        <div className="filter-group">
          <label htmlFor="status">Status:</label>
          <select id="status" value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)} className="filter-select">
            <option value="all">Todos</option>
            <option value="completed">Concluídas</option>
            <option value="running">Em Execução</option>
            <option value="pending">Pendentes</option>
            <option value="failed">Falharam</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sortBy">Ordenar por:</label>
          <select id="sortBy" value={filters.sortBy} onChange={(e) => handleFilterChange('sortBy', e.target.value)} className="filter-select">
            <option value="createdAt">Data de Criação</option>
            <option value="name">Nome</option>
            <option value="status">Status</option>
            <option value="score">Score</option>
          </select>
        </div>

        <div className="filter-group">
          <button onClick={() => handleFilterChange('sortOrder', filters.sortOrder === 'asc' ? 'desc' : 'asc')} className="sort-order-btn" title={`Ordenação ${filters.sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {filters.sortOrder === 'asc' ? (<polyline points="17 11 12 6 7 11"/>) : (<polyline points="7 13 12 18 17 13"/>)}
            </svg>
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedAssessments.length > 0 && (<div className="bulk-actions">
          <span className="selected-count">
            {selectedAssessments.length} avaliação(ões) selecionada(s)
          </span>
          <div className="bulk-action-buttons">
            <button onClick={() => setShowDeleteModal(true)} className="btn btn-danger">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3,6 5,6 21,6"/>
                <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
              </svg>
              Excluir Selecionadas
            </button>
          </div>
        </div>)}

      {/* Assessment Table */}
      <div className="assessment-table-container">
        <table className="assessment-table">
          <thead>
            <tr>
              <th>
                <input type="checkbox" checked={selectedAssessments.length === assessments.length && assessments.length > 0} onChange={handleSelectAll}/>
              </th>
              <th>Nome</th>
              <th>Status</th>
              <th>Score</th>
              <th>Findings</th>
              <th>Criada em</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {assessments.map((assessment) => (<tr key={assessment.id} className="assessment-row">
                <td>
                  <input type="checkbox" checked={selectedAssessments.includes(assessment.id)} onChange={() => handleSelectAssessment(assessment.id)}/>
                </td>
                <td>
                  <div className="assessment-name">
                    <span className="name">{assessment.name}</span>
                    {assessment.description && (<span className="description">{assessment.description}</span>)}
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${getStatusColor(assessment.status)}`}>
                    {getStatusLabel(assessment.status)}
                  </span>
                </td>
                <td>
                  {assessment.score !== null ? (<span className={`score ${getScoreColor(assessment.score)}`}>
                      {assessment.score}%
                    </span>) : (<span className="score-na">-</span>)}
                </td>
                <td>
                  {assessment.findingsCount !== null ? (<span className="findings-count">{assessment.findingsCount}</span>) : (<span className="findings-na">-</span>)}
                </td>
                <td>
                  <span className="date">{formatDate(assessment.createdAt)}</span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button onClick={() => navigate(`/assessments/${assessment.id}`)} className="btn btn-sm btn-secondary" title="Ver Detalhes">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </button>
                    
                    {assessment.status === 'running' && (<button onClick={() => handleCancelAssessment(assessment.id)} className="btn btn-sm btn-warning" title="Cancelar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="15" y1="9" x2="9" y2="15"/>
                          <line x1="9" y1="9" x2="15" y2="15"/>
                        </svg>
                      </button>)}
                    
                    <button onClick={() => dispatch((0, assessmentSlice_1.deleteAssessment)(assessment.id))} className="btn btn-sm btn-danger" title="Excluir">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3,6 5,6 21,6"/>
                        <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>))}
          </tbody>
        </table>

        {assessments.length === 0 && !loading && (<div className="empty-state">
            <div className="empty-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14,2 14,8 20,8"/>
              </svg>
            </div>
            <h3>Nenhuma avaliação encontrada</h3>
            <p>Comece criando sua primeira avaliação de segurança AWS.</p>
            <button onClick={() => navigate('/assessments/new')} className="btn btn-primary">
              Criar Nova Avaliação
            </button>
          </div>)}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (<div className="pagination">
          <button onClick={() => dispatch((0, assessmentSlice_1.fetchAssessments)({ ...filters, page: pagination.currentPage - 1 }))} disabled={pagination.currentPage === 1} className="pagination-btn">
            Anterior
          </button>
          
          <span className="pagination-info">
            Página {pagination.currentPage} de {pagination.totalPages}
          </span>
          
          <button onClick={() => dispatch((0, assessmentSlice_1.fetchAssessments)({ ...filters, page: pagination.currentPage + 1 }))} disabled={pagination.currentPage === pagination.totalPages} className="pagination-btn">
            Próxima
          </button>
        </div>)}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (<div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Confirmar Exclusão</h3>
            </div>
            <div className="modal-body">
              <p>
                Tem certeza que deseja excluir {selectedAssessments.length} avaliação(ões)?
                Esta ação não pode ser desfeita.
              </p>
            </div>
            <div className="modal-actions">
              <button onClick={() => setShowDeleteModal(false)} className="btn btn-secondary">
                Cancelar
              </button>
              <button onClick={handleDeleteSelected} className="btn btn-danger">
                Excluir
              </button>
            </div>
          </div>
        </div>)}

      {error && (<div className="error-message">
          <p>Erro ao carregar avaliações: {error}</p>
        </div>)}
    </div>);
};
exports.default = AssessmentList;
//# sourceMappingURL=AssessmentList.js.map