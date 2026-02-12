import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import routes from "./routes";
import { copilotkitHandler } from "./copilotkit";

dotenv.config();

const app = express();

const cors_origin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
  : "*";

app.use(cors({ origin: cors_origin }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ name: "Mail AI API", status: "ok" });
});

app.use("/copilotkit", copilotkitHandler);
app.use("/api/v1/mail", routes);

export default app;
