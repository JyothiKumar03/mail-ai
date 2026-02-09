import type { Model } from "mongoose";

import type { MAIL_PROVIDERS } from "../constants/mail";
import type { TDocument, TObjectId } from "./common";

export type TMailProvider = (typeof MAIL_PROVIDERS)[number];

export type TMailAccount = {
  provider: TMailProvider;
  email_address: string;
  is_active: boolean;
  last_synced_at: Date | null;
  access_token: string;
  refresh_token: string;
  token_expiry: Date;
  account_id: string;
  history_id: string | null;
  expiration_at: string;
  subscription_id: string | null;
  delta_link: string | null;
};

export type TMailAccountDoc<TId = TObjectId> = TDocument<TId> & TMailAccount;

export type TMailAccountModel = Model<TMailAccount>;
