
import dotenv from "dotenv";
import type { Env } from "../types";

dotenv.config();

export const env: Env = {
  KAFKA_BROKERS: process.env.KAFKA_BROKERS ?? "localhost:9092",
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID ?? "gluco-webhook",
}