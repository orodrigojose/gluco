
import dotenv from "dotenv";
import type { Env } from "../types";

dotenv.config();

const secret = process.env.GLUCO_WEBHOOK_TOKEN;
if (!secret || !/^[A-Za-z0-9._~-]{32,}$/.test(secret)) {
  throw new Error("Configure GLUCO_WEBHOOK_TOKEN with a URL-safe secret of at least 32 characters.");
}

export const env: Env = {
  KAFKA_BROKERS: process.env.KAFKA_BROKERS ?? "localhost:9092",
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID ?? "gluco-webhook",
  GLUCO_WEBHOOK_TOKEN: secret,
}
