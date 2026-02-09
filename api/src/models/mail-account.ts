import { model, Schema } from "mongoose";

import type { TMailAccount } from "../types/mail-account";
import { MAIL_PROVIDERS } from "../constants/mail";

const mail_account_schema = new Schema<TMailAccount>(
  {
    provider: {
      type: String,
      required: true,
      enum: MAIL_PROVIDERS,
    },
    email_address: {
      type: String,
      required: true,
    },
    is_active: {
      type: Boolean,
      default: true,
      required: true,
    },
    last_synced_at: {
      type: Date,
      default: null,
    },
    access_token: {
      type: String,
      required: true,
    },
    refresh_token: {
      type: String,
      required: true,
    },
    token_expiry: {
      type: Date,
      required: true,
    },
    account_id: {
      type: String,
      required: true,
    },
    history_id: {
      type: String,
      default: null,
    },
    expiration_at: {
      type: String,
      required: true,
    },
    subscription_id: {
      type: String,
      default: null,
    },
    delta_link: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

mail_account_schema.index(
  { email_address: 1, provider: 1 },
  { unique: true },
);
mail_account_schema.index({ provider: 1, account_id: 1 });
mail_account_schema.index({ is_active: 1, last_synced_at: 1 });

export const mail_account_model = model<TMailAccount>(
  "MailAccount",
  mail_account_schema,
  "mail_accounts",
);
