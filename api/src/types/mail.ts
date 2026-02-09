import type { Model } from "mongoose";

import type {
  MAIL_DIRECTION_VALUES,
  MAIL_INTENT_VALUES,
  MAIL_SENTIMENT_VALUES,
} from "../constants/mail";
import type { TDocument, TObjectId } from "./common";
import type { TMailProvider } from "./mail-account";

export type TMail<TMailMailAccount = TObjectId> = {
  provider: TMailProvider;
  mail_account: TMailMailAccount;
  source_id: string;
  account_id: string;
  thread_id: string;
  headers: TMailHeaders;
  received_at: Date;
  is_read: boolean;
  is_starred: boolean;
  is_deleted: boolean;
  is_draft: boolean;
  direction: TMailDirection;
  content_embeddings?: number[];
  sentiment?: TMailSentimentData;
  intent?: TMailIntentData[];
  topics?: TMailTopic[];
  keywords?: string[];
};

export type TMailHeaders = {
  from: string[];
  to: string[];
  date: Date;
  subject: string;
};

export type TMailAttachment = {
  filename: string;
  content_type: string;
  content_id: string;
  size: number;
  file_url: string;
};

export type TMailSentimentData = {
  type: TMailSentiment;
  magnitude: number;
};

export type TMailIntentData = {
  type: TMailIntent;
  magnitude: number;
  category: string;
};

export type TMailTopic = {
  name: string;
  relevance: number;
};

export type TMailIntent = (typeof MAIL_INTENT_VALUES)[number];

export type TMailSentiment = (typeof MAIL_SENTIMENT_VALUES)[number];

export type TMailDirection = (typeof MAIL_DIRECTION_VALUES)[number];

export type TMailDoc<TId = TObjectId, TMailMailAccount = TObjectId> =
  TDocument<TId> & TMail<TMailMailAccount>;

export type TMailModel<TMailMailAccount = TObjectId> = Model<
  TMail<TMailMailAccount>
>;
