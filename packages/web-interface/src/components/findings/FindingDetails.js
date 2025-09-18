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
const FindingDetails = () => {
    const { id } = (0, react_router_dom_1.useParams)();
    const navigate = (0, react_router_dom_1.useNavigate)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { currentFinding, comments, loading, error } = (0, store_1.useAppSelector)((state) => state.findings);
    const { user } = (0, store_1.useAppSelector)((state) => state.auth);
    const [newComment, setNewComment] = (0, react_1.useState)('');
    const [showStatusModal, setShowStatusModal] = (0, react_1.useState)(false);
    const [showAssignModal, setShowAssignModal] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        if (id) {
            dispatch((0, findingsSlice_1.fetchFindingById)(id));
            dispatch((0, findingsSlice_1.fetchComments)(id));
        }
    }, [dispatch, id]);
    const handleStatusChange = async (newStatus) => {
        if (id) {
            try {
                await dispatch((0, findingsSlice_1.updateFindingStatus)({ id, status: newStatus })).unwrap();
                setShowStatusModal(false);
            }
            catch (error) {
                console.error('Erro ao atualizar status:', error);
            }
        }
    };
    const handleAssign = async (assigneeId) => {
        if (id) {
            try {
                await dispatch((0, findingsSlice_1.assignFinding)({ id, assigneeId })).unwrap();
                setShowAssignModal(false);
            }
            catch (error) {
                console.error('Erro ao atribuir finding:', error);
            }
        }
    };
    const handleAddComment = async () => {
        if (id && newComment.trim()) {
            try {
                await dispatch((0, findingsSlice_1.addComment)({ id, comment: newComment })).unwrap();
                setNewComment('');
                dispatch((0, findingsSlice_1.fetchComments)(id));
            }
            catch (error) {
                console.error('Erro ao adicionar comentário:', error);
            }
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
    if (loading && !currentFinding) {
        return <LoadingSpinner_1.default text="Carregando finding..."/>;
    }
    if (error) {
        return (<div className="error-state">
        <div className="error-content">
          <h2>Erro ao carregar finding</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/findings')}>
            Voltar para Findings
          </button>
        </div>
      </div>);
    }
    if (!currentFinding) {
        return (<div className="not-found">
        <div className="not-found-content">
          <h2>Finding não encontrado</h2>
          <p>O finding solicitado não existe ou foi removido.</p>
          <button className="btn btn-primary" onClick={() => navigate('/findings')}>
            Voltar para Findings
          </button>
        </div>
      </div>);
    }
    return (<div className="finding-details">
      <div className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <button className="link-button" onClick={() => navigate('/findings')}>
              Findings
            </button>
            <span className="separator">/</span>
            <span>{currentFinding.title}</span>
          </div>
          
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={() => setShowAssignModal(true)}>
              {currentFinding.assignee ? 'Reatribuir' : 'Atribuir'}
            </button>
            <button className="btn btn-primary" onClick={() => setShowStatusModal(true)}>
              Alterar Status
            </button>
          </div>
        </div>
      </div>

      <div className="finding-content">
        <div className="main-content">
          {/* Finding Overview */}
          <div className="card finding-overview">
            <div className="card-header">
              <div className="finding-title">
                <h1>{currentFinding.title}</h1>
                <div className="finding-badges">
                  <span className={`badge ${getSeverityColor(currentFinding.severity)}`}>
                    {currentFinding.severity}
                  </span>
                  <span className={`badge ${getStatusColor(currentFinding.status)}`}>
                    {currentFinding.status}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card-body">
              <div className="finding-description">
                <h3>Descrição</h3>
                <p>{currentFinding.description}</p>
              </div>

              {currentFinding.recommendation && (<div className="finding-recommendation">
                  <h3>Recomendação</h3>
                  <p>{currentFinding.recommendation}</p>
                </div>)}

              {currentFinding.evidence && (<div className="finding-evidence">
                  <h3>Evidência</h3>
                  <pre className="code-block">
                    {JSON.stringify(currentFinding.evidence, null, 2)}
                  </pre>
                </div>)}
            </div>
          </div>

          {/* Resource Information */}
          <div className="card resource-info">
            <div className="card-header">
              <h2>Informações do Recurso</h2>
            </div>
            <div className="card-body">
              <div className="resource-grid">
                <div className="resource-item">
                  <label>Serviço AWS</label>
                  <span className="service-badge">{currentFinding.service}</span>
                </div>
                <div className="resource-item">
                  <label>Região</label>
                  <span>{currentFinding.region}</span>
                </div>
                <div className="resource-item">
                  <label>Conta</label>
                  <span>{currentFinding.accountId}</span>
                </div>
                <div className="resource-item">
                  <label>Recurso ID</label>
                  <span className="resource-id">{currentFinding.resourceId}</span>
                </div>
                {currentFinding.resourceType && (<div className="resource-item">
                    <label>Tipo do Recurso</label>
                    <span>{currentFinding.resourceType}</span>
                  </div>)}
                {currentFinding.tags && Object.keys(currentFinding.tags).length > 0 && (<div className="resource-item full-width">
                    <label>Tags</label>
                    <div className="tags-list">
                      {Object.entries(currentFinding.tags).map(([key, value]) => (<span key={key} className="tag">
                          {key}: {value}
                        </span>))}
                    </div>
                  </div>)}
              </div>
            </div>
          </div>

          {/* Compliance Information */}
          {currentFinding.complianceFrameworks && currentFinding.complianceFrameworks.length > 0 && (<div className="card compliance-info">
              <div className="card-header">
                <h2>Compliance</h2>
              </div>
              <div className="card-body">
                <div className="compliance-frameworks">
                  {currentFinding.complianceFrameworks.map((framework) => (<div key={framework.name} className="framework-item">
                      <div className="framework-header">
                        <span className="framework-name">{framework.name}</span>
                        <span className={`compliance-status ${framework.status}`}>
                          {framework.status}
                        </span>
                      </div>
                      {framework.controls && (<div className="framework-controls">
                          {framework.controls.map((control) => (<span key={control} className="control-tag">
                              {control}
                            </span>))}
                        </div>)}
                    </div>))}
                </div>
              </div>
            </div>)}

          {/* Comments Section */}
          <div className="card comments-section">
            <div className="card-header">
              <h2>Comentários ({comments.length})</h2>
            </div>
            <div className="card-body">
              {/* Add Comment */}
              <div className="add-comment">
                <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Adicionar comentário..." rows={3}/>
                <div className="comment-actions">
                  <button className="btn btn-primary" onClick={handleAddComment} disabled={!newComment.trim()}>
                    Adicionar Comentário
                  </button>
                </div>
              </div>

              {/* Comments List */}
              <div className="comments-list">
                {comments.map((comment) => (<div key={comment.id} className="comment-item">
                    <div className="comment-header">
                      <div className="comment-author">
                        <span className="author-name">{comment.author.name}</span>
                        <span className="author-role">{comment.author.role}</span>
                      </div>
                      <div className="comment-date">
                        {new Date(comment.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="comment-content">
                      {comment.content}
                    </div>
                  </div>))}
                
                {comments.length === 0 && (<div className="no-comments">
                    <p>Nenhum comentário ainda. Seja o primeiro a comentar!</p>
                  </div>)}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="sidebar-content">
          {/* Assignment Info */}
          <div className="card assignment-info">
            <div className="card-header">
              <h3>Atribuição</h3>
            </div>
            <div className="card-body">
              {currentFinding.assignee ? (<div className="assignee-info">
                  <div className="assignee-avatar">
                    {currentFinding.assignee.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="assignee-details">
                    <div className="assignee-name">{currentFinding.assignee.name}</div>
                    <div className="assignee-email">{currentFinding.assignee.email}</div>
                  </div>
                </div>) : (<div className="no-assignee">
                  <p>Não atribuído</p>
                  <button className="btn btn-sm btn-primary" onClick={() => handleAssign(user?.id || '')}>
                    Atribuir a mim
                  </button>
                </div>)}
            </div>
          </div>

          {/* Timeline */}
          <div className="card timeline-info">
            <div className="card-header">
              <h3>Timeline</h3>
            </div>
            <div className="card-body">
              <div className="timeline">
                <div className="timeline-item">
                  <div className="timeline-marker created"></div>
                  <div className="timeline-content">
                    <div className="timeline-title">Finding criado</div>
                    <div className="timeline-date">
                      {new Date(currentFinding.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                
                {currentFinding.updatedAt !== currentFinding.createdAt && (<div className="timeline-item">
                    <div className="timeline-marker updated"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Última atualização</div>
                      <div className="timeline-date">
                        {new Date(currentFinding.updatedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>)}
                
                {currentFinding.resolvedAt && (<div className="timeline-item">
                    <div className="timeline-marker resolved"></div>
                    <div className="timeline-content">
                      <div className="timeline-title">Resolvido</div>
                      <div className="timeline-date">
                        {new Date(currentFinding.resolvedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>)}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card quick-actions">
            <div className="card-header">
              <h3>Ações Rápidas</h3>
            </div>
            <div className="card-body">
              <div className="action-buttons">
                <button className="btn btn-sm btn-success" onClick={() => handleStatusChange('resolved')} disabled={currentFinding.status === 'resolved'}>
                  Marcar como Resolvido
                </button>
                <button className="btn btn-sm btn-warning" onClick={() => handleStatusChange('in_progress')} disabled={currentFinding.status === 'in_progress'}>
                  Em Progresso
                </button>
                <button className="btn btn-sm btn-secondary" onClick={() => handleStatusChange('false_positive')} disabled={currentFinding.status === 'false_positive'}>
                  Falso Positivo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Status Modal */}
      {showStatusModal && (<div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Alterar Status</h3>
              <button className="modal-close" onClick={() => setShowStatusModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="status-options">
                <button className="status-option open" onClick={() => handleStatusChange('open')}>
                  Aberto
                </button>
                <button className="status-option in-progress" onClick={() => handleStatusChange('in_progress')}>
                  Em Progresso
                </button>
                <button className="status-option resolved" onClick={() => handleStatusChange('resolved')}>
                  Resolvido
                </button>
                <button className="status-option false-positive" onClick={() => handleStatusChange('false_positive')}>
                  Falso Positivo
                </button>
              </div>
            </div>
          </div>
        </div>)}
    </div>);
};
exports.default = FindingDetails;
//# sourceMappingURL=FindingDetails.js.map