export { compileQuestionnaireFromKB } from "./compiler/compile-from-kb";
export { computeKbFingerprint } from "./compiler/fingerprint";
export { applyTemplate, resolveSectionForCategory } from "./compiler/section-resolver";
export type { PatientSection } from "./patient-ux/organize-questionnaire";
export { organizeQuestionnaireForPatient } from "./patient-ux/organize-questionnaire";
export { PLAIN_LANGUAGE_VERSION, resolvePlainLanguage } from "./plain-language/lexicon";
export { resolveUserFacingSymptoms } from "./plain-language/resolve-question";
export type {
  ActiveQuestionnaire,
  RuntimeQuestion,
  RuntimeSection,
} from "./runtime/build-questionnaire";
export { loadActiveQuestionnaire } from "./runtime/build-questionnaire";
export type { QuestionResponseValue } from "./runtime/evaluate-when";
export { evaluateWhen, visibleFollowups } from "./runtime/evaluate-when";
export type { EvaluationOutput } from "./runtime/score-evaluation";
export { buildEvaluationOutput } from "./runtime/score-evaluation";
export type { CompletedEvaluationOutput } from "./services/evaluation-service";
export type {
  CompileQuestionnaireResult,
  FollowupQuestion,
  QuestionConfig,
  QuestionInputType,
} from "./schema/question-config";
export {
  completeEvaluation,
  saveResponses,
  startEvaluation,
} from "./services/evaluation-service";
