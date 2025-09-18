import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { 
  fetchReports, 
  deleteReport, 
  generateReport,
  downloadReport 
} from '../../store/slices/reportsSlice';
import LoadingSpinner from '../common/LoadingSpinner';

interface Report {
  id: string;
  title: string;
  type: 'compliance' | 'security' | 'cost' | 'performance' | 'custom';
  status: 'generating' | 'completed' | 'failed' | 'scheduled';
  createdAt: string;
  completedAt?: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  format: 'pdf' | 'excel' | 'csv' | 'json';
  size?: number;
  downloadUrl?: string;
  description?: string;
  tags?: string[];
  schedule?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    nextRun?: string;
  };
}

const ReportsList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { reports, loading, error } = useAppSelector((state) => state.reports);
  
  const [filters, setFilters] = useState({
    type: '',
    status: '',
    dateRange: { start: '', end: '' },
    searchTerm: ''
  });
  
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'createdAt' | 'title' | 'type' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    dispatch(fetchReports());
  }, [dispatch]);

  const reportTypes = [
    { value: 'compliance', label: 'Compliance', icon: '✅', color: 'type-compliance' },
    { value: 'security', label: 'Segurança', icon: '🛡️', color: 'type-security' },
    { value: 'cost', label: 'Custos', icon: '💰', color: 'type-cost' },
    { value: 'performance', label: 'Performance', icon: '⚡', color: 'type-performance' },
    { value: 'custom', label: 'Personalizado', icon: '🔧', color: 'type-custom' }
  ];

  const statusOptions = [
    { value: 'generating', label: 'Gerando', color: 'status-generating' },
    { value: 'completed', label: 'Concluído', color: 'status-completed' },
    { value: 'failed', label: 'Falhou', color: 'status-failed' },
    { value: 'scheduled', label: 'Agendado', color: 'status-scheduled' }
  ];

  const filteredReports = reports.filter(report => {
    const matchesType = !filters.type || report.type === filters.type;
    const matchesStatus = !filters.status || report.status === filters.status;
    const matchesSearch = !filters.searchTerm || 
      report.title.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      report.description?.toLowerCase().includes(filters.searchTerm.toLowerCase());
    
    const matchesDateRange = (!filters.dateRange.start || 
      new Date(report.createdAt) >= new Date(filters.dateRange.start)) &&
      (!filters.dateRange.end || 
      new Date(report.createdAt) <= new Date(filters.dateRange.end));
    
    return matchesType && matchesStatus && matchesSearch && matchesDateRange;
  });

  const sortedReports = [...filteredReports].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    if (sortBy === 'createdAt') {
      aValue = new Date(aValue as string).getTime();
      bValue = new Date(bValue as string).getTime();
    }
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const handleSelectReport = (reportId: string) => {
    setSelectedReports(prev => 
      prev.includes(reportId) 
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  const handleSelectAll = () => {
    if (selectedReports.length === sortedReports.length) {
      setSelectedReports([]);
    } else {
      setSelectedReports(sortedReports.map(report => report.id));
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    try {
      await dispatch(deleteReport(reportId)).unwrap();
      setShowDeleteModal(false);
      setReportToDelete(null);
    } catch (error) {
      console.error('Erro ao deletar relatório:', error);
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(
        selectedReports.map(id => dispatch(deleteReport(id)).unwrap())
      );
      setSelectedReports([]);
    } catch (error) {
      console.error('Erro ao deletar relatórios:', error);
    }
  };

  const handleDownloadReport = async (reportId: string) => {
    try {
      await dispatch(downloadReport(reportId)).unwrap();
    } catch (error) {
      console.error('Erro ao baixar relatório:', error);
    }
  };

  const getTypeInfo = (type: string) => {
    return reportTypes.find(t => t.value === type) || reportTypes[0];
  };

  const getStatusInfo = (status: string) => {
    return statusOptions.find(s => s.value === status) || statusOptions[0];
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '-';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  if (loading && reports.length === 0) {
    return <LoadingSpinner text="Carregando relatórios..." />;
  }

  return (
    <div className="reports-list">
      <div className="list-header">
        <div className="header-content">
          <h2>Relatórios</h2>
          <p>Gerencie e visualize seus relatórios de compliance e segurança</p>
        </div>
        
        <div className="header-actions">
          <button className="btn btn-primary">
            Novo Relatório
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-row">
          <div className="filter-group">
            <input
              type="text"
              placeholder="Buscar relatórios..."
              value={filters.searchTerm}
              onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
              className="search-input"
            />
          </div>
          
          <div className="filter-group">
            <select
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
            >
              <option value="">Todos os tipos</option>
              {reportTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
            >
              <option value="">Todos os status</option>
              {statusOptions.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="filter-group date-range">
            <input
              type="date"
              value={filters.dateRange.start}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                dateRange: { ...prev.dateRange, start: e.target.value }
              }))}
            />
            <span>até</span>
            <input
              type="date"
              value={filters.dateRange.end}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                dateRange: { ...prev.dateRange, end: e.target.value }
              }))}
            />
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedReports.length > 0 && (
        <div className="bulk-actions">
          <div className="bulk-info">
            {selectedReports.length} relatório{selectedReports.length > 1 ? 's' : ''} selecionado{selectedReports.length > 1 ? 's' : ''}
          </div>
          <div className="bulk-buttons">
            <button 
              className="btn btn-sm btn-danger"
              onClick={handleBulkDelete}
            >
              Deletar Selecionados
            </button>
            <button 
              className="btn btn-sm btn-secondary"
              onClick={() => setSelectedReports([])}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="reports-table-container">
        <table className="reports-table">
          <thead>
            <tr>
              <th className="checkbox-column">
                <input
                  type="checkbox"
                  checked={selectedReports.length === sortedReports.length && sortedReports.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th 
                className={`sortable ${sortBy === 'title' ? `sorted-${sortOrder}` : ''}`}
                onClick={() => {
                  if (sortBy === 'title') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy('title');
                    setSortOrder('asc');
                  }
                }}
              >
                Título
              </th>
              <th 
                className={`sortable ${sortBy === 'type' ? `sorted-${sortOrder}` : ''}`}
                onClick={() => {
                  if (sortBy === 'type') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy('type');
                    setSortOrder('asc');
                  }
                }}
              >
                Tipo
              </th>
              <th 
                className={`sortable ${sortBy === 'status' ? `sorted-${sortOrder}` : ''}`}
                onClick={() => {
                  if (sortBy === 'status') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy('status');
                    setSortOrder('asc');
                  }
                }}
              >
                Status
              </th>
              <th>Criado por</th>
              <th 
                className={`sortable ${sortBy === 'createdAt' ? `sorted-${sortOrder}` : ''}`}
                onClick={() => {
                  if (sortBy === 'createdAt') {
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy('createdAt');
                    setSortOrder('desc');
                  }
                }}
              >
                Data de Criação
              </th>
              <th>Tamanho</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {sortedReports.map((report) => {
              const typeInfo = getTypeInfo(report.type);
              const statusInfo = getStatusInfo(report.status);
              
              return (
                <tr key={report.id} className={selectedReports.includes(report.id) ? 'selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedReports.includes(report.id)}
                      onChange={() => handleSelectReport(report.id)}
                    />
                  </td>
                  <td>
                    <div className="report-title">
                      <span className="title">{report.title}</span>
                      {report.description && (
                        <span className="description">{report.description}</span>
                      )}
                      {report.tags && report.tags.length > 0 && (
                        <div className="tags">
                          {report.tags.map(tag => (
                            <span key={tag} className="tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`type-badge ${typeInfo.color}`}>
                      <span className="type-icon">{typeInfo.icon}</span>
                      {typeInfo.label}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                    {report.status === 'generating' && (
                      <div className="progress-indicator">
                        <LoadingSpinner size="xs" />
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="user-info">
                      <span className="user-name">{report.createdBy.name}</span>
                      <span className="user-email">{report.createdBy.email}</span>
                    </div>
                  </td>
                  <td>
                    <div className="date-info">
                      <span className="date">{formatDate(report.createdAt)}</span>
                      {report.completedAt && (
                        <span className="completed-date">
                          Concluído: {formatDate(report.completedAt)}
                        </span>
                      )}
                      {report.schedule && (
                        <span className="schedule-info">
                          Próxima execução: {formatDate(report.schedule.nextRun || '')}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="file-size">{formatFileSize(report.size)}</span>
                    {report.format && (
                      <span className="file-format">{report.format.toUpperCase()}</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {report.status === 'completed' && report.downloadUrl && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => handleDownloadReport(report.id)}
                          title="Baixar relatório"
                        >
                          📥
                        </button>
                      )}
                      
                      <button
                        className="btn btn-sm btn-secondary"
                        title="Visualizar detalhes"
                      >
                        👁️
                      </button>
                      
                      {report.status !== 'generating' && (
                        <button
                          className="btn btn-sm btn-secondary"
                          title="Duplicar relatório"
                        >
                          📋
                        </button>
                      )}
                      
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          setReportToDelete(report.id);
                          setShowDeleteModal(true);
                        }}
                        title="Deletar relatório"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {sortedReports.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>Nenhum relatório encontrado</h3>
            <p>
              {filters.searchTerm || filters.type || filters.status 
                ? 'Tente ajustar os filtros para encontrar relatórios.'
                : 'Crie seu primeiro relatório para começar.'}
            </p>
            <button className="btn btn-primary">
              Criar Primeiro Relatório
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Confirmar Exclusão</h3>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>Tem certeza que deseja deletar este relatório?</p>
              <p className="warning-text">Esta ação não pode ser desfeita.</p>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancelar
              </button>
              <button 
                className="btn btn-danger"
                onClick={() => reportToDelete && handleDeleteReport(reportToDelete)}
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <strong>Erro:</strong> {error}
        </div>
      )}
    </div>
  );
};

export default ReportsList;