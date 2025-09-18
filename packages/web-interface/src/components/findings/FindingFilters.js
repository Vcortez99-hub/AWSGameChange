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
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const store_1 = require("../../store");
const findingsSlice_1 = require("../../store/slices/findingsSlice");
const FindingFilters = ({ onFiltersChange, className = '' }) => {
    const dispatch = (0, store_1.useAppDispatch)();
    const { filters, accounts, services } = (0, store_1.useAppSelector)((state) => state.findings);
    const [localFilters, setLocalFilters] = (0, react_1.useState)({
        severity: filters.severity || [],
        status: filters.status || [],
        service: filters.service || [],
        region: filters.region || [],
        accountId: filters.accountId || [],
        assignee: filters.assignee || '',
        dateRange: filters.dateRange || { start: '', end: '' },
        searchTerm: filters.searchTerm || '',
        complianceFramework: filters.complianceFramework || [],
        resourceType: filters.resourceType || []
    });
    const [showAdvanced, setShowAdvanced] = (0, react_1.useState)(false);
    const severityOptions = [
        { value: 'critical', label: 'Critical', color: 'severity-critical' },
        { value: 'high', label: 'High', color: 'severity-high' },
        { value: 'medium', label: 'Medium', color: 'severity-medium' },
        { value: 'low', label: 'Low', color: 'severity-low' },
        { value: 'info', label: 'Info', color: 'severity-info' }
    ];
    const statusOptions = [
        { value: 'open', label: 'Aberto', color: 'status-open' },
        { value: 'in_progress', label: 'Em Progresso', color: 'status-in-progress' },
        { value: 'resolved', label: 'Resolvido', color: 'status-resolved' },
        { value: 'false_positive', label: 'Falso Positivo', color: 'status-false-positive' }
    ];
    const regionOptions = [
        'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
        'eu-west-1', 'eu-west-2', 'eu-central-1', 'eu-north-1',
        'ap-southeast-1', 'ap-southeast-2', 'ap-northeast-1', 'ap-south-1',
        'sa-east-1', 'ca-central-1'
    ];
    const complianceFrameworks = [
        'SOC 2', 'PCI DSS', 'HIPAA', 'GDPR', 'ISO 27001',
        'NIST', 'CIS', 'AWS Config', 'AWS Security Hub'
    ];
    (0, react_1.useEffect)(() => {
        if (onFiltersChange) {
            onFiltersChange(localFilters);
        }
    }, [localFilters, onFiltersChange]);
    const handleFilterChange = (filterType, value) => {
        const newFilters = { ...localFilters, [filterType]: value };
        setLocalFilters(newFilters);
        dispatch((0, findingsSlice_1.setFilters)(newFilters));
    };
    const handleMultiSelectChange = (filterType, value) => {
        const currentValues = localFilters[filterType];
        const newValues = currentValues.includes(value)
            ? currentValues.filter(v => v !== value)
            : [...currentValues, value];
        handleFilterChange(filterType, newValues);
    };
    const handleClearFilters = () => {
        const clearedFilters = {
            severity: [],
            status: [],
            service: [],
            region: [],
            accountId: [],
            assignee: '',
            dateRange: { start: '', end: '' },
            searchTerm: '',
            complianceFramework: [],
            resourceType: []
        };
        setLocalFilters(clearedFilters);
        dispatch((0, findingsSlice_1.clearFilters)());
    };
    const getActiveFiltersCount = () => {
        let count = 0;
        if (localFilters.severity.length > 0)
            count++;
        if (localFilters.status.length > 0)
            count++;
        if (localFilters.service.length > 0)
            count++;
        if (localFilters.region.length > 0)
            count++;
        if (localFilters.accountId.length > 0)
            count++;
        if (localFilters.assignee)
            count++;
        if (localFilters.dateRange.start || localFilters.dateRange.end)
            count++;
        if (localFilters.searchTerm)
            count++;
        if (localFilters.complianceFramework.length > 0)
            count++;
        if (localFilters.resourceType.length > 0)
            count++;
        return count;
    };
    return (<div className={`finding-filters ${className}`}>
      <div className="filters-header">
        <div className="filters-title">
          <h3>Filtros</h3>
          {getActiveFiltersCount() > 0 && (<span className="active-filters-count">
              {getActiveFiltersCount()} ativo{getActiveFiltersCount() > 1 ? 's' : ''}
            </span>)}
        </div>
        
        <div className="filters-actions">
          <button className="btn btn-sm btn-secondary" onClick={() => setShowAdvanced(!showAdvanced)}>
            {showAdvanced ? 'Ocultar' : 'Avançado'}
          </button>
          
          {getActiveFiltersCount() > 0 && (<button className="btn btn-sm btn-outline" onClick={handleClearFilters}>
              Limpar Filtros
            </button>)}
        </div>
      </div>

      <div className="filters-content">
        {/* Search */}
        <div className="filter-group">
          <label>Buscar</label>
          <input type="text" placeholder="Buscar por título, descrição ou recurso..." value={localFilters.searchTerm} onChange={(e) => handleFilterChange('searchTerm', e.target.value)} className="search-input"/>
        </div>

        {/* Severity */}
        <div className="filter-group">
          <label>Severidade</label>
          <div className="checkbox-group">
            {severityOptions.map((option) => (<label key={option.value} className="checkbox-item">
                <input type="checkbox" checked={localFilters.severity.includes(option.value)} onChange={() => handleMultiSelectChange('severity', option.value)}/>
                <span className={`checkbox-label ${option.color}`}>
                  {option.label}
                </span>
              </label>))}
          </div>
        </div>

        {/* Status */}
        <div className="filter-group">
          <label>Status</label>
          <div className="checkbox-group">
            {statusOptions.map((option) => (<label key={option.value} className="checkbox-item">
                <input type="checkbox" checked={localFilters.status.includes(option.value)} onChange={() => handleMultiSelectChange('status', option.value)}/>
                <span className={`checkbox-label ${option.color}`}>
                  {option.label}
                </span>
              </label>))}
          </div>
        </div>

        {/* Service */}
        <div className="filter-group">
          <label>Serviço AWS</label>
          <select multiple value={localFilters.service} onChange={(e) => {
            const values = Array.from(e.target.selectedOptions, option => option.value);
            handleFilterChange('service', values);
        }} className="multi-select">
            {services.map((service) => (<option key={service} value={service}>
                {service}
              </option>))}
          </select>
        </div>

        {showAdvanced && (<>
            {/* Region */}
            <div className="filter-group">
              <label>Região</label>
              <select multiple value={localFilters.region} onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, option => option.value);
                handleFilterChange('region', values);
            }} className="multi-select">
                {regionOptions.map((region) => (<option key={region} value={region}>
                    {region}
                  </option>))}
              </select>
            </div>

            {/* Account */}
            <div className="filter-group">
              <label>Conta AWS</label>
              <select multiple value={localFilters.accountId} onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, option => option.value);
                handleFilterChange('accountId', values);
            }} className="multi-select">
                {accounts.map((account) => (<option key={account.id} value={account.id}>
                    {account.name} ({account.id})
                  </option>))}
              </select>
            </div>

            {/* Compliance Framework */}
            <div className="filter-group">
              <label>Framework de Compliance</label>
              <div className="checkbox-group">
                {complianceFrameworks.map((framework) => (<label key={framework} className="checkbox-item">
                    <input type="checkbox" checked={localFilters.complianceFramework.includes(framework)} onChange={() => handleMultiSelectChange('complianceFramework', framework)}/>
                    <span className="checkbox-label">
                      {framework}
                    </span>
                  </label>))}
              </div>
            </div>

            {/* Date Range */}
            <div className="filter-group">
              <label>Período</label>
              <div className="date-range">
                <input type="date" value={localFilters.dateRange.start} onChange={(e) => handleFilterChange('dateRange', {
                ...localFilters.dateRange,
                start: e.target.value
            })} placeholder="Data inicial"/>
                <span className="date-separator">até</span>
                <input type="date" value={localFilters.dateRange.end} onChange={(e) => handleFilterChange('dateRange', {
                ...localFilters.dateRange,
                end: e.target.value
            })} placeholder="Data final"/>
              </div>
            </div>

            {/* Assignee */}
            <div className="filter-group">
              <label>Responsável</label>
              <select value={localFilters.assignee} onChange={(e) => handleFilterChange('assignee', e.target.value)}>
                <option value="">Todos</option>
                <option value="me">Atribuído a mim</option>
                <option value="unassigned">Não atribuído</option>
                <option value="team">Minha equipe</option>
              </select>
            </div>
          </>)}
      </div>

      {/* Active Filters Summary */}
      {getActiveFiltersCount() > 0 && (<div className="active-filters-summary">
          <div className="summary-title">Filtros Ativos:</div>
          <div className="active-filters-list">
            {localFilters.severity.length > 0 && (<div className="filter-tag">
                Severidade: {localFilters.severity.join(', ')}
                <button onClick={() => handleFilterChange('severity', [])} className="remove-filter">
                  ×
                </button>
              </div>)}
            
            {localFilters.status.length > 0 && (<div className="filter-tag">
                Status: {localFilters.status.join(', ')}
                <button onClick={() => handleFilterChange('status', [])} className="remove-filter">
                  ×
                </button>
              </div>)}
            
            {localFilters.service.length > 0 && (<div className="filter-tag">
                Serviço: {localFilters.service.join(', ')}
                <button onClick={() => handleFilterChange('service', [])} className="remove-filter">
                  ×
                </button>
              </div>)}
            
            {localFilters.searchTerm && (<div className="filter-tag">
                Busca: "{localFilters.searchTerm}"
                <button onClick={() => handleFilterChange('searchTerm', '')} className="remove-filter">
                  ×
                </button>
              </div>)}
            
            {(localFilters.dateRange.start || localFilters.dateRange.end) && (<div className="filter-tag">
                Período: {localFilters.dateRange.start || '...'} - {localFilters.dateRange.end || '...'}
                <button onClick={() => handleFilterChange('dateRange', { start: '', end: '' })} className="remove-filter">
                  ×
                </button>
              </div>)}
          </div>
        </div>)}
    </div>);
};
exports.default = FindingFilters;
//# sourceMappingURL=FindingFilters.js.map