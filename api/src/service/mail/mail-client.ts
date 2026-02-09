import type { OAuth2Client } from "google-auth-library";
import { gmail_v1, google } from "googleapis";

import { create_google_oauth_client } from "./google";
import { throw_error } from "../../utils/throw-error";
import { env } from "../../constants/env";

export type TMailConnection = {
  email_address: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
};

export type TFetchMailOptions = {
  history_id?: string;
  max_results?: number;
  apply_date_filter?: boolean;
};

export type TWatchResponse = {
  history_id: string;
  expiration_at: string;
};

export type TUpdateHistoryIdParams = {
  history_id: string;
};

export type TGetMessageByIdParams = {
  message_id: string;
};

export type TGetThreadByIdParams = {
  thread_id: string;
};

export type TMailDirection = "INBOUND" | "OUTBOUND";

export type TMailHeaders = {
  from: string[];
  to: string[];
  subject: string;
  date: Date;
};

export type TParsedEmail = {
  source_id: string;
  thread_id: string;
  is_read: boolean;
  received_at: Date;
  headers: TMailHeaders;
  direction: TMailDirection;
};

export type TFetchContentResponse = {
  html_content: string;
  text_content: string;
  snippet: string;
};

export type TMailProvider = "gmail";

export interface IGmailClient {
  connect(connection: TMailConnection): Promise<boolean>;
  fetch_all_mails(options?: TFetchMailOptions): Promise<TParsedEmail[]>;
  get_message_by_id(
    params: TGetMessageByIdParams,
  ): Promise<gmail_v1.Schema$Message | null>;
  get_thread_by_id(
    params: TGetThreadByIdParams,
  ): Promise<gmail_v1.Schema$Thread | null>;
  get_profile(): Promise<gmail_v1.Schema$Profile | null>;
  add_webhook_watch(): Promise<TWatchResponse>;
  stop_webhook_watch(): Promise<void>;
  update_history_id(params: TUpdateHistoryIdParams): Promise<void>;
  extract_message_content(payload: gmail_v1.Schema$MessagePart): {
    html_content: string;
    text_content: string;
  };
  fetch_content(source_id: string): Promise<TFetchContentResponse>;
}

class GmailClient implements IGmailClient {
  private gmail: gmail_v1.Gmail | null = null;
  private oauth_client: OAuth2Client | null = null;
  private user_email: string | null = null;

  async connect(connection: TMailConnection): Promise<boolean> {
    try {
      this.oauth_client = create_google_oauth_client();
      this.gmail = google.gmail({ version: "v1", auth: this.oauth_client });
      this.user_email = connection.email_address;
      this.oauth_client.setCredentials({
        access_token: connection.access_token,
        refresh_token: connection.refresh_token,
        expiry_date: connection.expires_at,
      });

      return true;
    } catch (error) {
      console.error("gmail_client: connect failed", error);
      return false;
    }
  }

  async fetch_all_mails(options?: TFetchMailOptions): Promise<TParsedEmail[]> {
    try {
      if (!this.gmail) {
        throw_error("Gmail client not connected", 500);
      }

      let messages: gmail_v1.Schema$Message[] = [];

      if (options?.history_id) {
        const history_response = await this.gmail!.users.history.list({
          userId: "me",
          startHistoryId: options.history_id,
          maxResults: options?.max_results || 100,
          historyTypes: ["messageAdded", "messageDeleted"],
        });

        const history_records = history_response.data.history || [];
        for (const record of history_records) {
          if (record.messagesAdded) {
            messages.push(
              ...(record.messagesAdded.map((m) => m.message!).filter(Boolean) ||
                []),
            );
          }
        }
      } else {
        const apply_date_filter = options?.apply_date_filter !== false;
        const one_week_ago = new Date();
        one_week_ago.setDate(one_week_ago.getDate() - 7);
        const gmail_timestamp = Math.floor(one_week_ago.getTime() / 1000);
        const date_filter = `after:${gmail_timestamp}`;

        const response = await this.gmail!.users.messages.list({
          userId: "me",
          maxResults: options?.max_results || 100,
          labelIds: ["INBOX"],
          q: apply_date_filter ? date_filter : undefined,
        });

        messages = response.data.messages || [];
      }

      const emails: TParsedEmail[] = [];

      for (const message of messages) {
        if (!message.id) continue;

        try {
          const message_details = await this.gmail!.users.messages.get({
            userId: "me",
            id: message.id,
            format: "full",
          });

          const parsed_email = await this.parse_gmail_message(
            message_details.data,
          );
          if (parsed_email) {
            emails.push(parsed_email);
          }
        } catch (error) {
          console.error("gmail_client: fetch message failed", {
            message_id: message.id,
            error,
          });
        }
      }

      return emails;
    } catch (error) {
      console.error("gmail_client: fetch_all_mails failed", error);
      return [];
    }
  }

  async get_message_by_id({
    message_id,
  }: TGetMessageByIdParams): Promise<gmail_v1.Schema$Message | null> {
    try {
      const response = await this.gmail!.users.messages.get({
        userId: "me",
        id: message_id,
        format: "full",
      });
      return response.data;
    } catch (error) {
      console.error("gmail_client: get_message_by_id failed", error);
      return null;
    }
  }

  async get_thread_by_id({
    thread_id,
  }: TGetThreadByIdParams): Promise<gmail_v1.Schema$Thread | null> {
    try {
      if (!this.gmail) {
        throw_error("Gmail client not connected", 500);
      }

      const response = await this.gmail!.users.threads.get({
        userId: "me",
        id: thread_id,
        format: "full",
      });
      return response.data;
    } catch (error) {
      console.error("gmail_client: get_thread_by_id failed", error);
      return null;
    }
  }

  async get_profile(): Promise<gmail_v1.Schema$Profile | null> {
    try {
      const response = await this.gmail!.users.getProfile({
        userId: "me",
      });

      return response.data;
    } catch (error) {
      console.error("gmail_client: get_profile failed", error);
      return null;
    }
  }

  async add_webhook_watch(): Promise<TWatchResponse> {
    try {
      if (!this.gmail) {
        throw_error("Gmail client not connected", 500);
        return {
          history_id: "NA",
          expiration_at: "NA",
        };
      }

      const gmail_notification_topic_name = env.GOOGLE_NOTIFICATION_TOPIC_NAME;

      if (!gmail_notification_topic_name) {
        throw_error("Gmail notification topic name not configured", 500);
      }

      const watch_request: gmail_v1.Params$Resource$Users$Watch = {
        userId: "me",
        requestBody: {
          topicName: gmail_notification_topic_name,
          labelIds: ["INBOX"],
          labelFilterBehavior: "INCLUDE" as const,
        },
      };

      const response = await this.gmail!.users.watch(watch_request);

      if (!response.data.historyId || !response.data.expiration) {
        throw_error("Failed to get watch response data", 500);
      }

      await this.update_history_id({
        history_id: response.data.historyId ?? "NA",
      });

      return {
        history_id: response.data.historyId ?? "NA",
        expiration_at: String(response.data.expiration),
      };
    } catch (error) {
      console.error("gmail_client: add_webhook_watch failed", error);
      throw_error("Failed to setup Gmail webhook watch", 500);
      return {
        history_id: "NA",
        expiration_at: "NA",
      };
    }
  }

  async stop_webhook_watch(): Promise<void> {
    try {
      if (!this.gmail) {
        throw_error("Gmail client not connected", 500);
      }

      await this.gmail!.users.stop({ userId: "me" });
    } catch (error) {
      console.error("gmail_client: stop_webhook_watch failed", error);
      throw_error("Failed to stop Gmail webhook watch", 500);
    }
  }

  async update_history_id({
    history_id,
  }: TUpdateHistoryIdParams): Promise<void> {
    console.log("gmail_client: update_history_id", {
      history_id,
      user_email: this.user_email,
    });
  }

  private async parse_gmail_message(
    message: gmail_v1.Schema$Message,
  ): Promise<TParsedEmail | null> {
    try {
      if (!message.payload || !message.id) {
        return null;
      }

      const headers = message.payload.headers || [];
      const get_header = (name: string): string => {
        const header = headers.find(
          (h) => h.name?.toLowerCase() === name.toLowerCase(),
        );
        return header?.value || "";
      };

      const is_read = !(message.labelIds?.includes("UNREAD") ?? false);

      const date_header = get_header("date");
      const received_at = date_header ? new Date(date_header) : new Date();

      const direction = this.detect_email_direction(headers);

      return {
        source_id: message.id,
        thread_id: message.threadId || "",
        is_read,
        headers: {
          from: [get_header("from")],
          to: [get_header("to")],
          subject: get_header("subject"),
          date: received_at,
        },
        received_at,
        direction,
      };
    } catch (error) {
      console.error("gmail_client: parse_gmail_message failed", error);
      return null;
    }
  }

  private detect_email_direction(
    headers: gmail_v1.Schema$MessagePartHeader[],
  ): TMailDirection {
    if (!this.user_email) {
      return "INBOUND";
    }

    const user_email_lower = this.user_email.toLowerCase();

    const delivered_to_header = headers.find(
      (h) => h.name?.toLowerCase() === "delivered-to",
    );

    if (delivered_to_header?.value) {
      const delivered_to_email = delivered_to_header.value.toLowerCase().trim();
      if (delivered_to_email === user_email_lower) {
        return "INBOUND";
      }
    }

    return "INBOUND";
  }

  extract_message_content(payload: gmail_v1.Schema$MessagePart): {
    html_content: string;
    text_content: string;
  } {
    let html_content = "";
    let text_content = "";

    const extract_from_part = (part: gmail_v1.Schema$MessagePart) => {
      if (part.mimeType === "text/plain" && part.body?.data) {
        text_content = Buffer.from(part.body.data, "base64url").toString(
          "utf-8",
        );
      } else if (part.mimeType === "text/html" && part.body?.data) {
        html_content = Buffer.from(part.body.data, "base64url").toString(
          "utf-8",
        );
      } else if (part.parts) {
        for (const subpart of part.parts) {
          extract_from_part(subpart);
        }
      }
    };

    extract_from_part(payload);

    return { html_content, text_content };
  }

  async fetch_content(source_id: string): Promise<TFetchContentResponse> {
    if (!this.gmail) {
      throw new Error("Gmail client not connected");
    }

    const message = await this.get_message_by_id({ message_id: source_id });

    if (!message || !message.payload) {
      throw new Error("Message not found");
    }

    const { html_content, text_content } = this.extract_message_content(
      message.payload,
    );

    return {
      html_content: html_content || "",
      text_content: text_content || "",
      snippet: message.snippet || "",
    };
  }
}

export class MailClientFactory {
  static create_client({
    provider,
  }: {
    provider: TMailProvider;
  }): IGmailClient {
    if (provider !== "gmail") {
      throw new Error(`Unsupported mail provider: ${provider}`);
    }

    return new GmailClient();
  }
}
