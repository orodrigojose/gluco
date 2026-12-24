import dotenv from "dotenv";
import type { Env } from "../types";

dotenv.config();

const secret = process.env.GLUCO_WEBHOOK_TOKEN;
if (!secret || !/^[A-Za-z0-9._~-]{32,}$/.test(secret)) {
  throw new Error("Configure GLUCO_WEBHOOK_TOKEN with a URL-safe secret of at least 32 characters.");
}

export const env: Env = {
  USER_ID: parseInt(process.env.TELEGRAM_USERID!, 10)!,
  BOT_TOKEN: process.env.TELEGRAM_TOKEN!,
  WEBHOOK_URL: process.env.WEBHOOK_URL!,
  GLUCO_WEBHOOK_TOKEN: secret,
  KAFKA_BROKERS: process.env.KAFKA_BROKERS!,
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID!,
  KAFKA_CONSUMER_GROUP: process.env.KAFKA_CONSUMER_GROUP!
};
