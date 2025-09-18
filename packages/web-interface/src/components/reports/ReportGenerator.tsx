import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { 
  generateReport, 
  fetchReportTemplates,
  saveReportTemplate 
} from '../../store/slices/reportsSlice';
import LoadingSpinner from '../common/LoadingSpinner';

interface ReportConfig {
  title: string;
  description: string;
  type: 'compliance' | 'security' | 'cost' | 'performance' | 'custom';
  format: 'pdf' | 'excel' | 'csv' | 'json';
  template?: string;
  filters: {
    accounts: string[];
    regions: string[];
    services: string[];
    dateRange: { start: string; end: string };
    severity?: string[];
    status?: string[];
    complianceFrameworks?: string[];
  };
  sections: {
    executive_summary: boolean;
    detailed_findings: boolean;
    compliance_status: boolean;
    recommendations: boolean;
    charts_graphs: boolean;
    raw_data: boolean;
  };
  schedule?: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
    time: string;
    recipients: string[];
  };
  customizations: {
    logo?: string;
    branding: boolean;
    watermark: boolean;
    confidentiality: 'public' | 'internal' | 'confidential' | 'restricted';
  };
}

const ReportGenerator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    templates, 
    accounts, 
    services, 
    loading, 
    error 
  } = useAppSelector((state) => state.reports);

  const [config, setConfig] = useState<ReportConfig>({
    title: '',
    description: '',
    type: 'compliance',
    format: 'pdf',
    filters: {
      accounts: [],
      regions: [],
      services: [],
      dateRange: { start: '', end: '' },
      severity: [],
      status: [],
      complianceFrameworks: []
    },
    sections: {
      executive_summary: true,
      detailed_findings: true,
      compliance_status: true,
      recommendations: true,
      charts_graphs: true,
      raw_data: false
    },
    schedule: {
      enabled: false,
      frequency: 'weekly',
      time: '09:00',
      recipients: []
    },
    customizations: {
      branding: true,
      watermark: false,
      confidentiality: 'internal'
    }
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  const reportTypes = [
    { 
      value: 'compliance', 
      label: 'Compliance', 
      icon: '✅',
      description: 'Relatório de conformidade com frameworks regulatórios'
    },
    { 
      value: 'security', 
      label: 'Segurança', 
      icon: '🛡️',
      description: 'Análise de vulnerabilidades e riscos de segurança'
    },
    { 
      value: 'cost', 
      label: 'Custos', 
      icon: '💰',
      description: 'Otimização e análise de custos AWS'
    },
    { 
      value: 'performance', 
      label: 'Performance', 
      icon: '⚡',
      description: 'Métricas de performance e otimização'
    },
    { 
      value: 'custom', 
      label: 'Personalizado', 
      icon: '🔧',
      description: 'Relatório customizado com configurações específicas'
    }
  ];

  const regions = [
    'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
    'eu-west-1', 'eu-west-2', 'eu-central-1', 'eu-north-1',
    'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-south-1',
    'sa-east-1', 'ca-central-1'
  ];

  const complianceFrameworks = [
    'SOC 2', 'PCI DSS', 'HIPAA', 'GDPR', 'ISO 27001', 
    'NIST', 'CIS', 'AWS Config', 'AWS Security Hub'
  ];

  useEffect(() => {
    dispatch(fetchReportTemplates());
  }, [dispatch]);

  const validateStep = (step: number) => {
    const errors: {[key: string]: string} = {};
    
    if (step === 1) {
      if (!config.title.trim()) {
        errors.title = 'Título é obrigatório';
      }
      if (!config.type) {
        errors.type = 'Tipo de relatório é obrigatório';
      }
    }
    
    if (step === 2) {
      if (config.filters.accounts.length === 0) {
        errors.accounts = 'Selecione pelo menos uma conta AWS';
      }
      if (!config.filters.dateRange.start || !config.filters.dateRange.end) {
        errors.dateRange = 'Período é obrigatório';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleConfigChange = (path: string, value: any) => {
    setConfig(prev => {
      const keys = path.split('.');
      const newConfig = { ...prev };
      let current: any = newConfig;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newConfig;
    });
    
    // Clear field error when user makes changes
    if (formErrors[path]) {
      setFormErrors(prev => ({
        ...prev,
        [path]: ''
      }));
    }
  };

  const handleArrayToggle = (path: string, value: string) => {
    const currentArray = path.split('.').reduce((obj, key) => obj[key], config) as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    handleConfigChange(path, newArray);
  };

  const handleTemplateLoad = (templateId: string) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setConfig({ ...config, ...template.config });
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      setFormErrors({ templateName: 'Nome do template é obrigatório' });
      return;
    }
    
    try {
      await dispatch(saveReportTemplate({
        name: templateName,
        config,
        type: config.type
      })).unwrap();
      
      setSaveAsTemplate(false);
      setTemplateName('');
    } catch (error) {
      console.error('Erro ao salvar template:', error);
    }
  };

  const handleGenerate = async () => {
    if (!validateStep(currentStep)) {
      return;
    }
    
    try {
      await dispatch(generateReport(config)).unwrap();
      // Redirect to reports list or show success message
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
    }
  };

  const steps = [
    { number: 1, title: 'Configuração Básica', icon: '⚙️' },
    { number: 2, title: 'Filtros e Escopo', icon: '🎯' },
    { number: 3, title: 'Conteúdo e Seções', icon: '📄' },
    { number: 4, title: 'Agendamento e Entrega', icon: '📅' }
  ];

  return (
    <div className="report-generator">
      <div className="generator-header">
        <h1>Gerador de Relatórios</h1>
        <p>Configure e gere relatórios personalizados de compliance e segurança</p>
      </div>

      {/* Progress Steps */}
      <div className="steps-progress">
        {steps.map((step) => (
          <div 
            key={step.number}
            className={`step ${currentStep >= step.number ? 'active' : ''} ${currentStep === step.number ? 'current' : ''}`}
          >
            <div className="step-icon">{step.icon}</div>
            <div className="step-content">
              <div className="step-number">Passo {step.number}</div>
              <div className="step-title">{step.title}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="generator-content">
        {/* Step 1: Basic Configuration */}
        {currentStep === 1 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Configuração Básica</h2>
              <p>Defina as informações básicas do seu relatório</p>
            </div>

            {/* Load Template */}
            {templates.length > 0 && (
              <div className="card template-selector">
                <div className="card-header">
                  <h3>Usar Template Existente</h3>
                </div>
                <div className="card-body">
                  <div className="template-grid">
                    {templates.map((template) => (
                      <div 
                        key={template.id}
                        className="template-card"
                        onClick={() => handleTemplateLoad(template.id)}
                      >
                        <div className="template-icon">
                          {reportTypes.find(t => t.value === template.type)?.icon}
                        </div>
                        <div className="template-info">
                          <h4>{template.name}</h4>
                          <p>{template.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="card">
              <div className="card-body">
                <div className="form-group">
                  <label htmlFor="title">Título do Relatório *</label>
                  <input
                    type="text"
                    id="title"
                    value={config.title}
                    onChange={(e) => handleConfigChange('title', e.target.value)}
                    className={formErrors.title ? 'error' : ''}
                    placeholder="Ex: Relatório de Compliance Q1 2024"
                  />
                  {formErrors.title && (
                    <span className="error-message">{formErrors.title}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="description">Descrição</label>
                  <textarea
                    id="description"
                    value={config.description}
                    onChange={(e) => handleConfigChange('description', e.target.value)}
                    placeholder="Descreva o objetivo e escopo do relatório..."
                    rows={3}
                  />
                </div>

                <div className="form-group">
                  <label>Tipo de Relatório *</label>
                  <div className="report-types">
                    {reportTypes.map((type) => (
                      <label 
                        key={type.value}
                        className={`type-option ${config.type === type.value ? 'selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="type"
                          value={type.value}
                          checked={config.type === type.value}
                          onChange={(e) => handleConfigChange('type', e.target.value)}
                        />
                        <div className="type-content">
                          <div className="type-icon">{type.icon}</div>
                          <div className="type-info">
                            <h4>{type.label}</h4>
                            <p>{type.description}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {formErrors.type && (
                    <span className="error-message">{formErrors.type}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="format">Formato de Saída</label>
                  <select
                    id="format"
                    value={config.format}
                    onChange={(e) => handleConfigChange('format', e.target.value)}
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel (XLSX)</option>
                    <option value="csv">CSV</option>
                    <option value="json">JSON</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Filters and Scope */}
        {currentStep === 2 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Filtros e Escopo</h2>
              <p>Defina o escopo e filtros para o relatório</p>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="form-group">
                  <label>Contas AWS *</label>
                  <div className="checkbox-grid">
                    {accounts.map((account) => (
                      <label key={account.id} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={config.filters.accounts.includes(account.id)}
                          onChange={() => handleArrayToggle('filters.accounts', account.id)}
                        />
                        <span>{account.name} ({account.id})</span>
                      </label>
                    ))}
                  </div>
                  {formErrors.accounts && (
                    <span className="error-message">{formErrors.accounts}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Regiões AWS</label>
                  <div className="checkbox-grid">
                    {regions.map((region) => (
                      <label key={region} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={config.filters.regions.includes(region)}
                          onChange={() => handleArrayToggle('filters.regions', region)}
                        />
                        <span>{region}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Serviços AWS</label>
                  <div className="checkbox-grid">
                    {services.map((service) => (
                      <label key={service} className="checkbox-item">
                        <input
                          type="checkbox"
                          checked={config.filters.services.includes(service)}
                          onChange={() => handleArrayToggle('filters.services', service)}
                        />
                        <span>{service}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Período *</label>
                  <div className="date-range">
                    <input
                      type="date"
                      value={config.filters.dateRange.start}
                      onChange={(e) => handleConfigChange('filters.dateRange.start', e.target.value)}
                    />
                    <span>até</span>
                    <input
                      type="date"
                      value={config.filters.dateRange.end}
                      onChange={(e) => handleConfigChange('filters.dateRange.end', e.target.value)}
                    />
                  </div>
                  {formErrors.dateRange && (
                    <span className="error-message">{formErrors.dateRange}</span>
                  )}
                </div>

                {config.type === 'compliance' && (
                  <div className="form-group">
                    <label>Frameworks de Compliance</label>
                    <div className="checkbox-grid">
                      {complianceFrameworks.map((framework) => (
                        <label key={framework} className="checkbox-item">
                          <input
                            type="checkbox"
                            checked={config.filters.complianceFrameworks?.includes(framework)}
                            onChange={() => handleArrayToggle('filters.complianceFrameworks', framework)}
                          />
                          <span>{framework}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Content and Sections */}
        {currentStep === 3 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Conteúdo e Seções</h2>
              <p>Escolha quais seções incluir no relatório</p>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="sections-grid">
                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.executive_summary}
                      onChange={(e) => handleConfigChange('sections.executive_summary', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Resumo Executivo</h4>
                      <p>Visão geral dos principais achados e recomendações</p>
                    </div>
                  </label>

                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.detailed_findings}
                      onChange={(e) => handleConfigChange('sections.detailed_findings', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Achados Detalhados</h4>
                      <p>Lista completa de findings com descrições e evidências</p>
                    </div>
                  </label>

                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.compliance_status}
                      onChange={(e) => handleConfigChange('sections.compliance_status', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Status de Compliance</h4>
                      <p>Matriz de conformidade por framework e controle</p>
                    </div>
                  </label>

                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.recommendations}
                      onChange={(e) => handleConfigChange('sections.recommendations', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Recomendações</h4>
                      <p>Ações prioritárias para correção de problemas</p>
                    </div>
                  </label>

                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.charts_graphs}
                      onChange={(e) => handleConfigChange('sections.charts_graphs', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Gráficos e Visualizações</h4>
                      <p>Dashboards visuais com métricas e tendências</p>
                    </div>
                  </label>

                  <label className="section-item">
                    <input
                      type="checkbox"
                      checked={config.sections.raw_data}
                      onChange={(e) => handleConfigChange('sections.raw_data', e.target.checked)}
                    />
                    <div className="section-content">
                      <h4>Dados Brutos</h4>
                      <p>Anexo com dados detalhados em formato tabular</p>
                    </div>
                  </label>
                </div>

                <div className="customization-section">
                  <h3>Personalização</h3>
                  
                  <div className="form-group">
                    <label>Nível de Confidencialidade</label>
                    <select
                      value={config.customizations.confidentiality}
                      onChange={(e) => handleConfigChange('customizations.confidentiality', e.target.value)}
                    >
                      <option value="public">Público</option>
                      <option value="internal">Interno</option>
                      <option value="confidential">Confidencial</option>
                      <option value="restricted">Restrito</option>
                    </select>
                  </div>

                  <div className="checkbox-options">
                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={config.customizations.branding}
                        onChange={(e) => handleConfigChange('customizations.branding', e.target.checked)}
                      />
                      <span>Incluir branding da empresa</span>
                    </label>

                    <label className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={config.customizations.watermark}
                        onChange={(e) => handleConfigChange('customizations.watermark', e.target.checked)}
                      />
                      <span>Adicionar marca d'água</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Scheduling and Delivery */}
        {currentStep === 4 && (
          <div className="step-content">
            <div className="step-header">
              <h2>Agendamento e Entrega</h2>
              <p>Configure entrega automática e agendamento</p>
            </div>

            <div className="card">
              <div className="card-body">
                <div className="form-group">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={config.schedule?.enabled}
                      onChange={(e) => handleConfigChange('schedule.enabled', e.target.checked)}
                    />
                    <span>Agendar geração automática</span>
                  </label>
                </div>

                {config.schedule?.enabled && (
                  <>
                    <div className="form-group">
                      <label>Frequência</label>
                      <select
                        value={config.schedule.frequency}
                        onChange={(e) => handleConfigChange('schedule.frequency', e.target.value)}
                      >
                        <option value="daily">Diário</option>
                        <option value="weekly">Semanal</option>
                        <option value="monthly">Mensal</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Horário</label>
                      <input
                        type="time"
                        value={config.schedule.time}
                        onChange={(e) => handleConfigChange('schedule.time', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>Destinatários (emails)</label>
                      <textarea
                        placeholder="Digite os emails separados por vírgula..."
                        value={config.schedule.recipients.join(', ')}
                        onChange={(e) => handleConfigChange('schedule.recipients', 
                          e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                        )}
                        rows={3}
                      />
                    </div>
                  </>
                )}

                <div className="save-template-section">
                  <label className="checkbox-item">
                    <input
                      type="checkbox"
                      checked={saveAsTemplate}
                      onChange={(e) => setSaveAsTemplate(e.target.checked)}
                    />
                    <span>Salvar como template para uso futuro</span>
                  </label>

                  {saveAsTemplate && (
                    <div className="form-group">
                      <label htmlFor="templateName">Nome do Template</label>
                      <input
                        type="text"
                        id="templateName"
                        value={templateName}
                        onChange={(e) => setTemplateName(e.target.value)}
                        className={formErrors.templateName ? 'error' : ''}
                        placeholder="Ex: Template Compliance Mensal"
                      />
                      {formErrors.templateName && (
                        <span className="error-message">{formErrors.templateName}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="step-navigation">
          <div className="nav-left">
            {currentStep > 1 && (
              <button 
                className="btn btn-secondary"
                onClick={handlePrevious}
              >
                ← Anterior
              </button>
            )}
          </div>

          <div className="nav-right">
            {currentStep < 4 ? (
              <button 
                className="btn btn-primary"
                onClick={handleNext}
              >
                Próximo →
              </button>
            ) : (
              <div className="final-actions">
                {saveAsTemplate && (
                  <button 
                    className="btn btn-secondary"
                    onClick={handleSaveTemplate}
                    disabled={loading}
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Salvar Template'}
                  </button>
                )}
                
                <button 
                  className="btn btn-primary"
                  onClick={handleGenerate}
                  disabled={loading}
                >
                  {loading ? <LoadingSpinner size="sm" /> : 'Gerar Relatório'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <strong>Erro:</strong> {error}
        </div>
      )}
    </div>
  );
};

export default ReportGenerator;