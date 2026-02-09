import type { OAuth2Client } from "google-auth-library";
import { google } from "googleapis";

import { throw_error } from "../../utils/throw-error";
import { env } from "../../constants/env";

export const create_google_oauth_client = (): OAuth2Client => {
  const google_client_id = env.GOOGLE_OAUTH_CLIENT_ID ?? "NA";
  const google_client_secret = env.GOOGLE_OAUTH_CLIENT_SECRET ?? "NA";
  const google_redirect_uri = env.GOOGLE_REDIRECT_URI ?? "NA";

  if (
    google_client_id === "NA" ||
    google_client_secret === "NA" ||
    google_redirect_uri === "NA"
  ) {
    throw_error("Google OAuth credentials not configured", 500);
  }

  return new google.auth.OAuth2({
    client_id: google_client_id,
    client_secret: google_client_secret,
    redirect_uris: [google_redirect_uri]
  });
};
