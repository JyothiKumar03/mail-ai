import type { GenerateAuthUrlOpts } from "google-auth-library";
import { google } from "googleapis";

import { create_google_oauth_client } from "./google";
import { throw_error } from "../../utils/throw-error";

type TGetGoogleAuthTokenFromCodeParams = {
  code: string;
};

type TGetGoogleAuthTokenFromCodeResponse = {
  email_address: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
};

export const generate_gmail_access_oauth_url = (state?: string): string => {
  const oauth_client = create_google_oauth_client();

  const scopes: GenerateAuthUrlOpts["scope"] = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
    "openid",
  ];

  return oauth_client.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
    prompt: "consent",
    state: state,
  });
};

export const get_google_auth_token_from_code = async ({
  code,
}: TGetGoogleAuthTokenFromCodeParams): Promise<
  TGetGoogleAuthTokenFromCodeResponse | undefined
> => {
  try {
    const oauth_client = create_google_oauth_client();
    const { tokens } = await oauth_client.getToken(code);

    if (!tokens.access_token || !tokens.refresh_token || !tokens.expiry_date) {
      throw_error("Failed to get required tokens from Google", 400);
    }

    oauth_client.setCredentials(tokens);
    const gmail = google.gmail({ version: "v1", auth: oauth_client });

    const profile_response = await gmail.users.getProfile({ userId: "me" });
    const email_address = profile_response.data.emailAddress;

    if (!email_address) {
      throw_error("Failed to get email address from Google profile", 400);
    }

    return {
      email_address: email_address ?? "NA",
      access_token: tokens.access_token ?? "NA",
      refresh_token: tokens.refresh_token ?? "NA",
      expires_at: tokens.expiry_date ?? 0,
    };
  } catch (error) {
    console.error("gmail_oauth: token exchange failed", error);
    throw_error("Failed to authenticate with Google", 400);
  }
};
