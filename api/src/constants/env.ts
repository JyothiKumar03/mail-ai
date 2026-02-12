import { config } from "dotenv";

config();

type TEnv = {
  PORT: number;
  CORS_ORIGIN: string;
  DB_URL: string;
  GOOGLE_OAUTH_CLIENT_ID: string;
  GOOGLE_OAUTH_CLIENT_SECRET: string;
  GOOGLE_NOTIFICATION_TOPIC_NAME: string;
  GOOGLE_REDIRECT_URI: string;
  COPILOT_AGENT_NAME: string;
};

export const env: TEnv = {
  PORT: process.env.PORT ? Number(process.env.PORT) : 8000,
  CORS_ORIGIN: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN : "*",
  DB_URL: process.env.DB_URL || "NA",
  GOOGLE_OAUTH_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID || "NA",
  GOOGLE_OAUTH_CLIENT_SECRET: process.env.GOOGLE_OAUTH_CLIENT_SECRET || "NA",
  GOOGLE_NOTIFICATION_TOPIC_NAME:
    process.env.GOOGLE_NOTIFICATION_TOPIC_NAME || "NA",
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || "NA",
  COPILOT_AGENT_NAME: process.env.COPILOT_AGENT_NAME || "mail-ai",
};
