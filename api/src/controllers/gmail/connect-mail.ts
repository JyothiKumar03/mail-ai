import type { Request as TRequest, Response as TResponse } from "express";

import { generate_gmail_access_oauth_url } from "../../service/mail/gmail";

type TConnectMailQuery = {
  provider?: string;
  state?: string;
};

const is_valid_provider = (provider: string): provider is "gmail" => {
  return provider === "gmail";
};

export const connect_mail_account = (req: TRequest, res: TResponse) => {
  const query = req.query as TConnectMailQuery;

  const provider = typeof query.provider === "string" ? query.provider : "";

  if (!provider || !is_valid_provider(provider)) {
    res.status(400).json({ message: "Unsupported mail provider" });
    return;
  }

  let state = typeof query.state === "string" ? query.state : "";

  const auth_url = generate_gmail_access_oauth_url(state || undefined);

  res.status(200).json({
    message: "OAuth URL generated successfully",
    data: {
      auth_url,
      provider,
    },
  });
};
