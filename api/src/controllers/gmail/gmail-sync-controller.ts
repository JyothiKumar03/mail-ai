import type { Request as TRequest, Response as TResponse } from "express";

import { MailClientFactory } from "../../service/mail/mail-client";
import { mg } from "../../models";

type TGmailPubsubMessage = {
  message?: {
    data?: string;
    messageId?: string;
    publishTime?: string;
  };
  subscription?: string;
};

type TGmailNotificationData = {
  emailAddress?: string;
  historyId?: string | number;
};

export const gmail_sync = async (req: TRequest, res: TResponse) => {
  const payload = req.body as TGmailPubsubMessage | undefined;

  if (!payload?.message?.data) {
    console.log("gmail_sync: missing message data", {
      body: req.body
    });
    res.status(200).json({ message: "missing message data" });
    return;
  }

  const message_data = payload.message.data;

  let decoded_data = "";
  try {
    decoded_data = Buffer.from(message_data, "base64url").toString("utf-8");
  } catch (error) {
    console.log("gmail_sync: failed to decode data", {
      error: (error as Error).message
    });
    res.status(200).json({ message: "invalid encoded data" });
    return;
  }

  let parsed_data: TGmailNotificationData | undefined;
  try {
    parsed_data = JSON.parse(decoded_data) as TGmailNotificationData;
  } catch (error) {
    console.log("gmail_sync: invalid json", {
      decoded_data,
      error: (error as Error).message
    });
    res.status(200).json({ message: "invalid json data" });
    return;
  }

  console.log("gmail_sync: notification", {
    notification: parsed_data,
    raw: decoded_data,
  });

  if (!parsed_data?.emailAddress || !parsed_data?.historyId) {
    res.status(200).json({ message: "missing notification fields" });
    return;
  }

  const email_address = String(parsed_data.emailAddress).toLowerCase().trim();
  const history_id = String(parsed_data.historyId);

  try {
    const mail_account = await mg.mail_account.findOne({
      provider: "gmail",
      email_address,
      is_active: true,
    });

    if (!mail_account) {
      console.log("gmail_sync: mail account not found", {
        email_address,
      });
      res.status(200).json({ message: "mail account not found" });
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
      console.log("gmail_sync: failed to connect mail client", {
        email_address,
      });
      res.status(500).json({ message: "failed to connect mail client" });
      return;
    }

    const parsed_emails = await mail_client.fetch_all_mails({
      history_id: mail_account.history_id || undefined,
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

    mail_account.history_id = history_id;
    mail_account.last_synced_at = new Date();
    await mail_account.save();

    res.status(200).json({
      message: "gmail sync received",
      data: {
        email_address,
        synced: parsed_emails.length,
      },
    });
  } catch (error) {
    console.log("gmail_sync: failed", {
      error: (error as Error).message,
    });
    res.status(200).json({ message: "gmail sync failed" });
  }
};
