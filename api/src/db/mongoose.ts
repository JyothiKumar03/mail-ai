import mongoose from "mongoose";

import { env } from "../constants/env";

export const connect_mongo = async (): Promise<void> => {
  const mongo_uri = env.DB_URL;

  if (!mongo_uri || mongo_uri === "NA") {
    throw new Error("MONGO_URI is not configured");
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(mongo_uri);
};
