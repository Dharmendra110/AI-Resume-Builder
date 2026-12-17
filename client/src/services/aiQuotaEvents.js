export const AI_QUOTA_EVENT =
  "resume-app:ai-quota-changed";

export function notifyAIQuotaChanged() {
  window.dispatchEvent(
    new Event(AI_QUOTA_EVENT)
  );
}