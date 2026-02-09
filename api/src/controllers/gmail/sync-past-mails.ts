import type { Request as TRequest, Response as TResponse } from "express";

import { MailClientFactory } from "../../service/mail/mail-client";
import { mg } from "../../models";
import { MAX_BACKFILL_MAILS } from "../../constants/mail";

type TSyncPastMailsQuery = {
  mail_account_id?: string;
  limit?: string;
};

const parse_limit = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return MAX_BACKFILL_MAILS;
  }
  return Math.min(Math.floor(parsed), MAX_BACKFILL_MAILS);
};

export const sync_past_mails = async (req: TRequest, res: TResponse) => {
  try {
    const query = req.query as TSyncPastMailsQuery;
    const mail_account_id = query.mail_account_id;
    const limit = parse_limit(query.limit);

    if (!mail_account_id) {
      res.status(400).json({ message: "Missing mail_account_id" });
      return;
    }

    const mail_account = await mg.mail_account.findOne({
      email_address: mail_account_id,
    });

    if (!mail_account) {
      res.status(404).json({ message: "Mail account not found" });
      return;
    }

    const mail_client = MailClientFactory.create_client({
      provider: "gmail",
    });

    const is_connected = await mail_client.connect({
      email_address: mail_account.email_address,
      access_token: mail_account.access_token,
      refresh_token: mail_account.refresh_token,
      expires_at: mail_account.token_expiry?.getTime() ?? 0,
    });

    if (!is_connected) {
      res.status(500).json({ message: "Failed to connect Gmail client" });
      return;
    }

    const parsed_emails = await mail_client.fetch_all_mails({
      max_results: limit,
      apply_date_filter: false,
    });

    for (const mail of parsed_emails) {
      await mg.mail.updateOne(
        { source_id: mail.source_id },
        {
          $setOnInsert: {
            provider: mail_account.provider,
            mail_account: mail_account._id,
            source_id: mail.source_id,
            account_id: mail_account.account_id,
            is_starred: false,
            is_deleted: false,
            is_draft: false,
          },
          $set: {
            is_read: mail.is_read,
            headers: mail.headers,
            received_at: mail.received_at,
            thread_id: mail.thread_id,
            direction: mail.direction,
          },
        },
        { upsert: true },
      );
    }

    mail_account.last_synced_at = new Date();
    await mail_account.save();

    res.status(200).json({
      message: "Past mails synced",
      data: {
        mail_account_id,
        synced: parsed_emails.length,
        limit,
      },
    });
  } catch (error) {
    console.log("sync_past_mails: failed", {
      error: (error as Error).message,
    });
    res.status(500).json({ message: "Failed to sync past mails" });
  }
};
