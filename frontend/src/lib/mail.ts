export type MailApiItem = {
  body: string;
  subject: string;
  to: string[];
  from: string;
  time: string;
};

export type MailItem = MailApiItem & {
  id: string;
};

const toBase64Url = (value: string) => {
  if (typeof window === "undefined" && typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf-8").toString("base64url");
  }

  if (typeof window === "undefined") {
    return encodeURIComponent(value);
  }

  const base64 = window.btoa(unescape(encodeURIComponent(value)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

export const createMailId = (mail: MailApiItem) => {
  const raw = [mail.from, mail.subject, mail.time].join("|");
  return toBase64Url(raw);
};

export const normalizeMailItem = (mail: MailApiItem): MailItem => ({
  ...mail,
  id: createMailId(mail)
});

export const formatMailTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
};

export const formatMailDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
};

export const getSenderName = (value: string) => {
  if (!value) return "Unknown sender";
  const match = value.match(/^(.*?)\s*<.*>$/);
  if (match?.[1]) {
    return match[1].trim();
  }
  const emailMatch = value.match(/^[^@]+/);
  return emailMatch ? emailMatch[0] : value;
};

export const getInitials = (value: string) => {
  const parts = value.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
