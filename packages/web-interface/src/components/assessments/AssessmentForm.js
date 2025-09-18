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
const AssessmentForm = () => {
    const navigate = (0, react_router_dom_1.useNavigate)();
    const { id } = (0, react_router_dom_1.useParams)();
    const dispatch = (0, store_1.useAppDispatch)();
    const { templates, currentAssessment, loading, error } = (0, store_1.useAppSelector)((state) => state.assessments);
    const [formData, setFormData] = (0, react_1.useState)({
        name: '',
        description: '',
        templateId: '',
        targetAccounts: [],
        scheduledDate: '',
        tags: [],
        configuration: {
            regions: [],
            services: [],
            complianceFrameworks: []
        }
    });
    const [errors, setErrors] = (0, react_1.useState)({});
    const [tagInput, setTagInput] = (0, react_1.useState)('');
    const [accountInput, setAccountInput] = (0, react_1.useState)('');
    const isEditing = Boolean(id);
    (0, react_1.useEffect)(() => {
        if (isEditing && id) {
            dispatch((0, assessmentSlice_1.fetchAssessmentById)(id));
        }
    }, [dispatch, id, isEditing]);
    (0, react_1.useEffect)(() => {
        if (isEditing && currentAssessment) {
            setFormData({
                name: currentAssessment.name,
                description: currentAssessment.description,
                templateId: currentAssessment.templateId,
                targetAccounts: currentAssessment.targetAccounts,
                scheduledDate: currentAssessment.scheduledDate || '',
                tags: currentAssessment.tags,
                configuration: currentAssessment.configuration
            });
        }
    }, [isEditing, currentAssessment]);
    const validateForm = () => {
        const newErrors = {};
        if (!formData.name.trim()) {
            newErrors.name = 'Nome é obrigatório';
        }
        if (!formData.description.trim()) {
            newErrors.description = 'Descrição é obrigatória';
        }
        if (!formData.templateId) {
            newErrors.templateId = 'Template é obrigatório';
        }
        if (formData.targetAccounts.length === 0) {
            newErrors.targetAccounts = 'Pelo menos uma conta deve ser selecionada';
        }
        if (formData.configuration.regions.length === 0) {
            newErrors.regions = 'Pelo menos uma região deve ser selecionada';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            return;
        }
        try {
            if (isEditing && id) {
                await dispatch((0, assessmentSlice_1.updateAssessment)({ id, data: formData })).unwrap();
            }
            else {
                await dispatch((0, assessmentSlice_1.createAssessment)(formData)).unwrap();
            }
            navigate('/assessments');
        }
        catch (error) {
            console.error('Erro ao salvar avaliação:', error);
        }
    };
    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };
    const handleConfigurationChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            configuration: {
                ...prev.configuration,
                [field]: value
            }
        }));
    };
    const addTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            handleInputChange('tags', [...formData.tags, tagInput.trim()]);
            setTagInput('');
        }
    };
    const removeTag = (tagToRemove) => {
        handleInputChange('tags', formData.tags.filter(tag => tag !== tagToRemove));
    };
    const addAccount = () => {
        if (accountInput.trim() && !formData.targetAccounts.includes(accountInput.trim())) {
            handleInputChange('targetAccounts', [...formData.targetAccounts, accountInput.trim()]);
            setAccountInput('');
        }
    };
    const removeAccount = (accountToRemove) => {
        handleInputChange('targetAccounts', formData.targetAccounts.filter(account => account !== accountToRemove));
    };
    const awsRegions = [
        'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
        'eu-west-1', 'eu-west-2', 'eu-west-3', 'eu-central-1',
        'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-northeast-2'
    ];
    const awsServices = [
        'EC2', 'S3', 'RDS', 'Lambda', 'IAM', 'VPC', 'CloudTrail',
        'CloudWatch', 'ELB', 'Auto Scaling', 'Route 53', 'CloudFront'
    ];
    const complianceFrameworks = [
        'SOC 2', 'PCI DSS', 'HIPAA', 'GDPR', 'ISO 27001', 'NIST', 'CIS'
    ];
    if (loading && isEditing) {
        return <LoadingSpinner_1.default text="Carregando avaliação..."/>;
    }
    return (<div className="assessment-form">
      <div className="form-header">
        <h1>{isEditing ? 'Editar Avaliação' : 'Nova Avaliação'}</h1>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/assessments')}>
            Cancelar
          </button>
          <button type="submit" form="assessment-form" className="btn btn-primary" disabled={loading}>
            {loading ? 'Salvando...' : (isEditing ? 'Atualizar' : 'Criar')}
          </button>
        </div>
      </div>

      {error && (<div className="alert alert-error">
          {error}
        </div>)}

      <form id="assessment-form" onSubmit={handleSubmit} className="form">
        <div className="form-section">
          <h2>Informações Básicas</h2>
          
          <div className="form-group">
            <label htmlFor="name">Nome *</label>
            <input type="text" id="name" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className={errors.name ? 'error' : ''} placeholder="Nome da avaliação"/>
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Descrição *</label>
            <textarea id="description" value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} className={errors.description ? 'error' : ''} placeholder="Descrição da avaliação" rows={3}/>
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="templateId">Template *</label>
            <select id="templateId" value={formData.templateId} onChange={(e) => handleInputChange('templateId', e.target.value)} className={errors.templateId ? 'error' : ''}>
              <option value="">Selecione um template</option>
              {templates.map(template => (<option key={template.id} value={template.id}>
                  {template.name}
                </option>))}
            </select>
            {errors.templateId && <span className="error-message">{errors.templateId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="scheduledDate">Data Agendada</label>
            <input type="datetime-local" id="scheduledDate" value={formData.scheduledDate} onChange={(e) => handleInputChange('scheduledDate', e.target.value)}/>
          </div>
        </div>

        <div className="form-section">
          <h2>Contas de Destino</h2>
          
          <div className="form-group">
            <label>Contas AWS *</label>
            <div className="input-with-button">
              <input type="text" value={accountInput} onChange={(e) => setAccountInput(e.target.value)} placeholder="ID da conta AWS (ex: 123456789012)" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAccount())}/>
              <button type="button" onClick={addAccount} className="btn btn-secondary">
                Adicionar
              </button>
            </div>
            
            <div className="tags-container">
              {formData.targetAccounts.map(account => (<span key={account} className="tag">
                  {account}
                  <button type="button" onClick={() => removeAccount(account)}>×</button>
                </span>))}
            </div>
            {errors.targetAccounts && <span className="error-message">{errors.targetAccounts}</span>}
          </div>
        </div>

        <div className="form-section">
          <h2>Configuração</h2>
          
          <div className="form-group">
            <label>Regiões *</label>
            <div className="checkbox-grid">
              {awsRegions.map(region => (<label key={region} className="checkbox-item">
                  <input type="checkbox" checked={formData.configuration.regions.includes(region)} onChange={(e) => {
                const newRegions = e.target.checked
                    ? [...formData.configuration.regions, region]
                    : formData.configuration.regions.filter(r => r !== region);
                handleConfigurationChange('regions', newRegions);
            }}/>
                  {region}
                </label>))}
            </div>
            {errors.regions && <span className="error-message">{errors.regions}</span>}
          </div>

          <div className="form-group">
            <label>Serviços AWS</label>
            <div className="checkbox-grid">
              {awsServices.map(service => (<label key={service} className="checkbox-item">
                  <input type="checkbox" checked={formData.configuration.services.includes(service)} onChange={(e) => {
                const newServices = e.target.checked
                    ? [...formData.configuration.services, service]
                    : formData.configuration.services.filter(s => s !== service);
                handleConfigurationChange('services', newServices);
            }}/>
                  {service}
                </label>))}
            </div>
          </div>

          <div className="form-group">
            <label>Frameworks de Compliance</label>
            <div className="checkbox-grid">
              {complianceFrameworks.map(framework => (<label key={framework} className="checkbox-item">
                  <input type="checkbox" checked={formData.configuration.complianceFrameworks.includes(framework)} onChange={(e) => {
                const newFrameworks = e.target.checked
                    ? [...formData.configuration.complianceFrameworks, framework]
                    : formData.configuration.complianceFrameworks.filter(f => f !== framework);
                handleConfigurationChange('complianceFrameworks', newFrameworks);
            }}/>
                  {framework}
                </label>))}
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Tags</h2>
          
          <div className="form-group">
            <label>Tags</label>
            <div className="input-with-button">
              <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Adicionar tag" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}/>
              <button type="button" onClick={addTag} className="btn btn-secondary">
                Adicionar
              </button>
            </div>
            
            <div className="tags-container">
              {formData.tags.map(tag => (<span key={tag} className="tag">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)}>×</button>
                </span>))}
            </div>
          </div>
        </div>
      </form>
    </div>);
};
exports.default = AssessmentForm;
//# sourceMappingURL=AssessmentForm.js.map