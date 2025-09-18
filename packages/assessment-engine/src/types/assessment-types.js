"use strict";
// Assessment Engine Types and Interfaces
Object.defineProperty(exports, "__esModule", { value: true });
exports.MLPredictionError = exports.RuleExecutionError = exports.AssessmentError = void 0;
// Error Types
class AssessmentError extends Error {
    code;
    assessmentId;
    resourceId;
    constructor(message, code, assessmentId, resourceId) {
        super(message);
        this.code = code;
        this.assessmentId = assessmentId;
        this.resourceId = resourceId;
        this.name = 'AssessmentError';
    }
}
exports.AssessmentError = AssessmentError;
class RuleExecutionError extends AssessmentError {
    ruleId;
    constructor(message, ruleId, assessmentId, resourceId) {
        super(message, 'RULE_EXECUTION_ERROR', assessmentId, resourceId);
        this.ruleId = ruleId;
        this.name = 'RuleExecutionError';
    }
}
exports.RuleExecutionError = RuleExecutionError;
class MLPredictionError extends AssessmentError {
    modelId;
    constructor(message, modelId, assessmentId) {
        super(message, 'ML_PREDICTION_ERROR', assessmentId);
        this.modelId = modelId;
        this.name = 'MLPredictionError';
    }
}
exports.MLPredictionError = MLPredictionError;
//# sourceMappingURL=assessment-types.js.map