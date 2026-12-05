import dotenv from "dotenv";
import type { Env } from "../types";

dotenv.config();

export const env: Env = {
  KAFKA_BROKERS: process.env.KAFKA_BROKERS ?? "localhost:9092",
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID ?? "ai-worker",
  KAFKA_CONSUMER_GROUP: process.env.KAFKA_CONSUMER_GROUP ?? "ai-workers",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY!,
  API_URL: process.env.API_URL!,
};
