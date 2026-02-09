import type { Request as TRequest, Response as TResponse } from "express";
import { Types } from "mongoose";

import { MailClientFactory } from "../../service/mail/mail-client";
import { mg } from "../../models";

type TMailItem = {
  body: string;
  subject: string;
  to: string[];
  from: string;
  time: string;
};

type TGetAllMailsQuery = {
  mail_account_id?: string;
  email_address?: string;
  limit?: string;
};

const parse_limit = (value: string | undefined): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 10;
  }
  return Math.min(Math.floor(parsed), 50);
};


export const get_all_mails = async (req: TRequest, res: TResponse) => {
  try {
    const query = req.query as TGetAllMailsQuery;
    const mail_account_id =
      typeof query.mail_account_id === "string" ? query.mail_account_id : "";
    const email_address =
      typeof query.email_address === "string" ? query.email_address : "";
    const limit = parse_limit(query.limit);

    if (!mail_account_id && !email_address) {
      res.status(400).json({
        message: "Missing mail_account_id or email_address",
      });
      return;
    }

    const normalized_email = email_address.toLowerCase().trim();
    const has_valid_id = mail_account_id
      ? Types.ObjectId.isValid(mail_account_id)
      : false;

    if (mail_account_id && !has_valid_id && !normalized_email) {
      res.status(400).json({ message: "Invalid mail_account_id" });
      return;
    }

    const filter: Record<string, string> = {};
    if (has_valid_id) {
      filter._id = mail_account_id;
    } else if (normalized_email) {
      filter.email_address = normalized_email;
    }

    const mail_account =
      Object.keys(filter).length > 0
        ? await mg.mail_account.findOne(filter)
        : null;

    if (!mail_account) {
      res.status(404).json({ message: "Mail account not found" });
      return;
    }

    const mail_filter = { mail_account: mail_account._id };

    const mails = await mg.mail
      .find(mail_filter)
      .sort({ received_at: -1 })
      .limit(limit)
      .lean();

    let mail_client: ReturnType<typeof MailClientFactory.create_client> | null =
      null;

    mail_client = MailClientFactory.create_client({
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

    const mail_items = await Promise.all(
      mails.map(async (mail) => {
        let body = "";

        try {
          const content = await mail_client.fetch_content(mail.source_id);
          body =
            content.text_content ||
            content.html_content ||
            content.snippet ||
            "";
        } catch (content_error) {
          console.log("get_all_mails: fetch_content failed", {
            source_id: mail.source_id,
            error: (content_error as Error).message,
          });
        }

        const item: TMailItem = {
          body,
          subject: mail.headers?.subject || "",
          to: mail.headers?.to || [],
          from: mail.headers?.from?.[0] || "",
          time: mail.received_at?.toISOString() || new Date().toISOString(),
        };

        return item;
      }),
    );

    res.status(200).json({
      message: "Mails fetched",
      data: mail_items,
    });
  } catch (error) {
    console.log("get_all_mails: failed", {
      error: (error as Error).message,
    });
    res.status(500).json({ message: "Failed to fetch mails" });
  }
};
