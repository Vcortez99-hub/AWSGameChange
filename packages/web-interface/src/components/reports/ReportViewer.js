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
const reportsSlice_1 = require("../../store/slices/reportsSlice");
const LoadingSpinner_1 = __importDefault(require("../common/LoadingSpinner"));
const ReportViewer = ({ reportId: propReportId, embedded = false }) => {
    const { reportId: paramReportId } = (0, react_router_dom_1.useParams)();
    const reportId = propReportId || paramReportId;
    const navigate = (0, react_router_dom_1.useNavigate)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { currentReport, loading, error } = (0, store_1.useAppSelector)((state) => state.reports);
    const [viewMode, setViewMode] = (0, react_1.useState)('preview');
    const [showShareModal, setShowShareModal] = (0, react_1.useState)(false);
    const [showDeleteModal, setShowDeleteModal] = (0, react_1.useState)(false);
    const [shareConfig, setShareConfig] = (0, react_1.useState)({
        emails: '',
        message: '',
        expiresIn: '7', // days
        allowDownload: true,
        requireAuth: false
    });
    (0, react_1.useEffect)(() => {
        if (reportId) {
            dispatch((0, reportsSlice_1.fetchReport)(reportId));
        }
    }, [dispatch, reportId]);
    const handleDownload = async (format) => {
        if (!reportId)
            return;
        try {
            await dispatch((0, reportsSlice_1.downloadReport)({
                reportId,
                format: format || currentReport?.format
            })).unwrap();
        }
        catch (error) {
            console.error('Erro ao baixar relatório:', error);
        }
    };
    const handleShare = async () => {
        if (!reportId)
            return;
        try {
            await dispatch((0, reportsSlice_1.shareReport)({
                reportId,
                emails: shareConfig.emails.split(',').map(email => email.trim()).filter(Boolean),
                message: shareConfig.message,
                expiresIn: parseInt(shareConfig.expiresIn),
                allowDownload: shareConfig.allowDownload,
                requireAuth: shareConfig.requireAuth
            })).unwrap();
            setShowShareModal(false);
            setShareConfig({
                emails: '',
                message: '',
                expiresIn: '7',
                allowDownload: true,
                requireAuth: false
            });
        }
        catch (error) {
            console.error('Erro ao compartilhar relatório:', error);
        }
    };
    const handleDelete = async () => {
        if (!reportId)
            return;
        try {
            await dispatch((0, reportsSlice_1.deleteReport)(reportId)).unwrap();
            setShowDeleteModal(false);
            if (!embedded) {
                navigate('/reports');
            }
        }
        catch (error) {
            console.error('Erro ao deletar relatório:', error);
        }
    };
    const handleRegenerate = async () => {
        if (!reportId)
            return;
        try {
            await dispatch((0, reportsSlice_1.regenerateReport)(reportId)).unwrap();
        }
        catch (error) {
            console.error('Erro ao regenerar relatório:', error);
        }
    };
    const formatFileSize = (bytes) => {
        if (bytes === 0)
            return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };
    const getStatusBadge = (status) => {
        const statusConfig = {
            'completed': { label: 'Concluído', class: 'success' },
            'generating': { label: 'Gerando', class: 'warning' },
            'failed': { label: 'Falhou', class: 'error' },
            'scheduled': { label: 'Agendado', class: 'info' }
        };
        const config = statusConfig[status] ||
            { label: status, class: 'default' };
        return (<span className={`badge badge-${config.class}`}>
        {config.label}
      </span>);
    };
    if (loading) {
        return (<div className="report-viewer loading">
        <LoadingSpinner_1.default />
        <p>Carregando relatório...</p>
      </div>);
    }
    if (error) {
        return (<div className="report-viewer error">
        <div className="error-content">
          <h2>Erro ao carregar relatório</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => reportId && dispatch((0, reportsSlice_1.fetchReport)(reportId))}>
            Tentar novamente
          </button>
        </div>
      </div>);
    }
    if (!currentReport) {
        return (<div className="report-viewer not-found">
        <div className="not-found-content">
          <h2>Relatório não encontrado</h2>
          <p>O relatório solicitado não existe ou foi removido.</p>
          {!embedded && (<button className="btn btn-primary" onClick={() => navigate('/reports')}>
              Voltar aos relatórios
            </button>)}
        </div>
      </div>);
    }
    return (<div className={`report-viewer ${viewMode} ${embedded ? 'embedded' : ''}`}>
      {/* Header */}
      <div className="viewer-header">
        <div className="header-left">
          <div className="report-info">
            <h1>{currentReport.title}</h1>
            <div className="report-meta">
              <span className="meta-item">
                <strong>Tipo:</strong> {currentReport.type}
              </span>
              <span className="meta-item">
                <strong>Formato:</strong> {currentReport.format.toUpperCase()}
              </span>
              <span className="meta-item">
                <strong>Gerado em:</strong> {new Date(currentReport.createdAt).toLocaleString()}
              </span>
              <span className="meta-item">
                <strong>Tamanho:</strong> {formatFileSize(currentReport.fileSize)}
              </span>
              <span className="meta-item">
                {getStatusBadge(currentReport.status)}
              </span>
            </div>
            {currentReport.description && (<p className="report-description">{currentReport.description}</p>)}
          </div>
        </div>

        <div className="header-actions">
          {!embedded && (<button className="btn btn-secondary" onClick={() => setViewMode(viewMode === 'preview' ? 'fullscreen' : 'preview')}>
              {viewMode === 'preview' ? '🔍 Tela Cheia' : '📄 Preview'}
            </button>)}

          <div className="dropdown">
            <button className="btn btn-secondary dropdown-toggle">
              📥 Download
            </button>
            <div className="dropdown-menu">
              <button onClick={() => handleDownload()}>
                Download Original ({currentReport.format.toUpperCase()})
              </button>
              {currentReport.format !== 'pdf' && (<button onClick={() => handleDownload('pdf')}>
                  Download como PDF
                </button>)}
              {currentReport.format !== 'excel' && (<button onClick={() => handleDownload('excel')}>
                  Download como Excel
                </button>)}
            </div>
          </div>

          <button className="btn btn-secondary" onClick={() => setShowShareModal(true)}>
            📤 Compartilhar
          </button>

          <button className="btn btn-secondary" onClick={handleRegenerate} disabled={currentReport.status === 'generating'}>
            🔄 Regenerar
          </button>

          {!embedded && (<div className="dropdown">
              <button className="btn btn-secondary dropdown-toggle">
                ⚙️ Ações
              </button>
              <div className="dropdown-menu">
                <button onClick={() => navigate(`/reports/edit/${reportId}`)}>
                  ✏️ Editar Configuração
                </button>
                <button onClick={() => navigate(`/reports/duplicate/${reportId}`)}>
                  📋 Duplicar
                </button>
                <hr />
                <button onClick={() => setShowDeleteModal(true)} className="text-danger">
                  🗑️ Deletar
                </button>
              </div>
            </div>)}
        </div>
      </div>

      {/* Content */}
      <div className="viewer-content">
        {currentReport.status === 'generating' ? (<div className="generating-state">
            <LoadingSpinner_1.default size="lg"/>
            <h3>Gerando relatório...</h3>
            <p>Este processo pode levar alguns minutos dependendo do tamanho dos dados.</p>
            <div className="progress-info">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${currentReport.progress || 0}%` }}/>
              </div>
              <span>{currentReport.progress || 0}% concluído</span>
            </div>
          </div>) : currentReport.status === 'failed' ? (<div className="failed-state">
            <div className="error-icon">❌</div>
            <h3>Falha na geração do relatório</h3>
            <p>{currentReport.errorMessage || 'Ocorreu um erro durante a geração do relatório.'}</p>
            <div className="failed-actions">
              <button className="btn btn-primary" onClick={handleRegenerate}>
                Tentar novamente
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/reports/generator')}>
                Criar novo relatório
              </button>
            </div>
          </div>) : (<div className="report-preview">
            {currentReport.format === 'pdf' ? (<div className="pdf-viewer">
                <iframe src={currentReport.previewUrl || currentReport.downloadUrl} title={currentReport.title} width="100%" height="100%"/>
              </div>) : currentReport.format === 'excel' ? (<div className="excel-preview">
                <div className="preview-placeholder">
                  <div className="placeholder-icon">📊</div>
                  <h3>Arquivo Excel</h3>
                  <p>Preview não disponível para arquivos Excel.</p>
                  <button className="btn btn-primary" onClick={() => handleDownload()}>
                    Download para visualizar
                  </button>
                </div>
              </div>) : (<div className="data-preview">
                {currentReport.previewData ? (<div className="data-table">
                    <table>
                      <thead>
                        <tr>
                          {Object.keys(currentReport.previewData[0] || {}).map((key) => (<th key={key}>{key}</th>))}
                        </tr>
                      </thead>
                      <tbody>
                        {currentReport.previewData.slice(0, 100).map((row, index) => (<tr key={index}>
                            {Object.values(row).map((value, cellIndex) => (<td key={cellIndex}>{String(value)}</td>))}
                          </tr>))}
                      </tbody>
                    </table>
                    {currentReport.previewData.length > 100 && (<div className="preview-note">
                        Mostrando primeiras 100 linhas de {currentReport.previewData.length} total.
                      </div>)}
                  </div>) : (<div className="preview-placeholder">
                    <div className="placeholder-icon">📄</div>
                    <h3>Preview não disponível</h3>
                    <p>Faça o download para visualizar o conteúdo completo.</p>
                    <button className="btn btn-primary" onClick={() => handleDownload()}>
                      Download
                    </button>
                  </div>)}
              </div>)}
          </div>)}
      </div>

      {/* Share Modal */}
      {showShareModal && (<div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Compartilhar Relatório</h3>
              <button className="modal-close" onClick={() => setShowShareModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="shareEmails">Emails dos destinatários</label>
                <textarea id="shareEmails" value={shareConfig.emails} onChange={(e) => setShareConfig(prev => ({ ...prev, emails: e.target.value }))} placeholder="Digite os emails separados por vírgula..." rows={3}/>
              </div>

              <div className="form-group">
                <label htmlFor="shareMessage">Mensagem (opcional)</label>
                <textarea id="shareMessage" value={shareConfig.message} onChange={(e) => setShareConfig(prev => ({ ...prev, message: e.target.value }))} placeholder="Adicione uma mensagem personalizada..." rows={3}/>
              </div>

              <div className="form-group">
                <label htmlFor="expiresIn">Link expira em</label>
                <select id="expiresIn" value={shareConfig.expiresIn} onChange={(e) => setShareConfig(prev => ({ ...prev, expiresIn: e.target.value }))}>
                  <option value="1">1 dia</option>
                  <option value="7">7 dias</option>
                  <option value="30">30 dias</option>
                  <option value="90">90 dias</option>
                  <option value="0">Nunca</option>
                </select>
              </div>

              <div className="checkbox-options">
                <label className="checkbox-item">
                  <input type="checkbox" checked={shareConfig.allowDownload} onChange={(e) => setShareConfig(prev => ({ ...prev, allowDownload: e.target.checked }))}/>
                  <span>Permitir download</span>
                </label>

                <label className="checkbox-item">
                  <input type="checkbox" checked={shareConfig.requireAuth} onChange={(e) => setShareConfig(prev => ({ ...prev, requireAuth: e.target.checked }))}/>
                  <span>Exigir autenticação</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowShareModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleShare} disabled={!shareConfig.emails.trim()}>
                Compartilhar
              </button>
            </div>
          </div>
        </div>)}

      {/* Delete Modal */}
      {showDeleteModal && (<div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Confirmar Exclusão</h3>
              <button className="modal-close" onClick={() => setShowDeleteModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                Tem certeza que deseja deletar o relatório <strong>"{currentReport.title}"</strong>?
              </p>
              <p className="text-warning">
                Esta ação não pode ser desfeita.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Deletar
              </button>
            </div>
          </div>
        </div>)}
    </div>);
};
exports.default = ReportViewer;
//# sourceMappingURL=ReportViewer.js.map