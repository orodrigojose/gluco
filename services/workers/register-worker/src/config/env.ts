import dotenv from "dotenv";
import type { Env } from "../types/env";

dotenv.config();

export const env: Env = {
  KAFKA_BROKERS: process.env.KAFKA_BROKERS ?? "localhost:9092",
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID ?? "register-worker",
  KAFKA_CONSUMER_GROUP: process.env.KAFKA_CONSUMER_GROUP ?? "register-worker",
  API_URL: process.env.API_URL!
};
