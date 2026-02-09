import { model, Schema } from "mongoose";

import type {
  TMail,
  TMailHeaders,
  TMailIntentData,
  TMailSentimentData,
  TMailTopic,
} from "../types/mail";
import {
  MAIL_DIRECTION_VALUES,
  MAIL_INTENT_VALUES,
  MAIL_PROVIDERS,
  MAIL_SENTIMENT_VALUES,
} from "../constants/mail";

const mail_headers_schema = new Schema<TMailHeaders>(
  {
    from: [{ type: String, required: true }],
    to: [{ type: String, required: true }],
    date: { type: Date, required: true },
    subject: { type: String, required: true },
  },
  { _id: false },
);

const mail_sentiment_data_schema = new Schema<TMailSentimentData>(
  {
    type: {
      type: String,
      required: true,
      enum: MAIL_SENTIMENT_VALUES,
    },
    magnitude: { type: Number, required: true },
  },
  { _id: false },
);

const mail_intent_data_schema = new Schema<TMailIntentData>(
  {
    type: {
      type: String,
      required: true,
      enum: MAIL_INTENT_VALUES,
    },
    magnitude: { type: Number, required: true },
    category: { type: String, required: true },
  },
  { _id: false },
);

const mail_topic_schema = new Schema<TMailTopic>(
  {
    name: { type: String, required: true },
    relevance: { type: Number, required: true },
  },
  { _id: false },
);

const mail_schema = new Schema<TMail>(
  {
    provider: {
      type: String,
      required: true,
      enum: MAIL_PROVIDERS,
    },
    mail_account: {
      type: Schema.Types.ObjectId,
      ref: "MailAccount",
      required: true,
    },
    source_id: {
      type: String,
      required: true,
    },
    account_id: {
      type: String,
      required: true,
    },
    thread_id: {
      type: String,
      required: true,
    },
    headers: {
      type: mail_headers_schema,
      required: true,
    },
    received_at: {
      type: Date,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
      required: true,
    },
    is_starred: {
      type: Boolean,
      default: false,
      required: true,
    },
    is_deleted: {
      type: Boolean,
      default: false,
      required: true,
    },
    is_draft: {
      type: Boolean,
      default: false,
      required: true,
    },
    direction: {
      type: String,
      required: true,
      enum: MAIL_DIRECTION_VALUES,
    },
    content_embeddings: {
      type: [Number],
      default: undefined,
    },
    sentiment: {
      type: mail_sentiment_data_schema,
      default: undefined,
    },
    intent: {
      type: [mail_intent_data_schema],
      default: undefined,
    },
    topics: {
      type: [mail_topic_schema],
      default: undefined,
    },
    keywords: {
      type: [String],
      default: undefined,
    },
  },
  { timestamps: true },
);

mail_schema.index({ mail_account: 1, received_at: -1 });
mail_schema.index({ thread_id: 1 });
mail_schema.index({ source_id: 1 }, { unique: true });
mail_schema.index({ direction: 1, received_at: -1 });
mail_schema.index({ is_read: 1 });
mail_schema.index({ is_starred: 1 });
mail_schema.index({ is_deleted: 1 });
mail_schema.index({ "sentiment.type": 1 });
mail_schema.index({ "intent.type": 1 });
mail_schema.index({ keywords: 1 });

export const mail_model = model<TMail>("Mail", mail_schema, "mails");
