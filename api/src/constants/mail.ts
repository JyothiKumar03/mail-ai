export const MIN_DURATION_MS = 30000;
export const MAX_BACKFILL_MAILS = 50;

export const MAIL_PROVIDERS = ["gmail", "outlook"] as const;

export const MAIL_INTENT_VALUES = [
  "INQUIRY",
  "COMPLAINT",
  "LEAD",
  "SUPPORT",
  "INFORMATIONAL",
  "TASK",
  "OTHER",
] as const;

export const MAIL_SENTIMENT_VALUES = [
  "POSITIVE",
  "NEGATIVE",
  "NEUTRAL",
] as const;

export const MAIL_DIRECTION_VALUES = ["INBOUND", "OUTBOUND"] as const;
