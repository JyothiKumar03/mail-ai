import type { Request as TRequest, Response as TResponse } from "express";

import { get_google_auth_token_from_code } from "../../service/mail/gmail";
import { MailClientFactory } from "../../service/mail/mail-client";
import { env } from "../../constants/env";
import { mg } from "../../models";

type TCallbackMailQuery = {
  code?: string;
  error?: string;
  state?: string;
};

const get_query_value = (value: unknown): string => {
  return typeof value === "string" ? value : "";
};

export const callback_gmail = async (req: TRequest, res: TResponse) => {
  console.log("callback_gmail: called", JSON.stringify(req.query, null, 2));
  const query = req.query as TCallbackMailQuery;

  const code = get_query_value(query.code);
  const error = get_query_value(query.error);
  const state = get_query_value(query.state);

  const redirect_base_url = env.GOOGLE_REDIRECT_URI;

  const redirect_with_status = (status: string) => {
    if (redirect_base_url) {
      res.redirect(`${redirect_base_url}/manage/mail-accounts?${status}`);
      return true;
    }
    return false;
  };

  if (error || !code) {
    if (!redirect_with_status("error=authentication_denied")) {
      res.status(400).json({ message: "Authentication denied" });
    }
    return;
  }

  try {
    const tokens = await get_google_auth_token_from_code({ code: code });

    const mail_client = MailClientFactory.create_client({
      provider: "gmail",
    });

    const is_connected = await mail_client.connect({
      email_address: tokens?.email_address ?? "NA",
      access_token: tokens?.access_token ?? "NA",
      refresh_token: tokens?.refresh_token ?? "NA",
      expires_at: tokens?.expires_at ?? 0,
    });

    if (!is_connected) {
      throw new Error("Failed to connect to Gmail client");
    }

    const profile = await mail_client.get_profile();

    if (!profile?.emailAddress) {
      throw new Error("Failed to fetch Gmail profile");
    }

    const watch_response = await mail_client.add_webhook_watch();

    console.log("callback_gmail: connected", {
      email_address: profile.emailAddress,
      history_id: watch_response.history_id,
      expiration_at: watch_response.expiration_at,
      state,
    });
    const normalized_email = profile.emailAddress.toLowerCase().trim();

    await mg.mail_account.findOneAndUpdate(
      {
        provider: "gmail",
        email_address: normalized_email,
      },
      {
        provider: "gmail",
        email_address: normalized_email,
        is_active: true,
        last_synced_at: null,
        access_token: tokens?.access_token ?? "NA",
        refresh_token: tokens?.refresh_token ?? "NA",
        token_expiry: new Date(tokens?.expires_at ?? 0),
        account_id: normalized_email,
        history_id: watch_response.history_id,
        expiration_at: watch_response.expiration_at,
        subscription_id: null,
        delta_link: null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    if (!redirect_with_status("success=connected")) {
      res.status(200).json({
        message: "Gmail connected",
        data: {
          email_address: profile.emailAddress,
          history_id: watch_response.history_id,
          expiration_at: watch_response.expiration_at,
          state,
          tokens,
        },
      });
    }
  } catch (connect_error) {
    console.log("callback_gmail: failed", {
      error: (connect_error as Error).message,
    });

    if (!redirect_with_status("error=failed_to_connect")) {
      res.status(500).json({ message: "Failed to connect Gmail" });
    }
  }
};
