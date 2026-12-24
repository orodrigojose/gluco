import dotenv from "dotenv";
import type { Env } from "../types/env";

dotenv.config();

const { API_URL, REGISTER_WORKER_EMAIL, REGISTER_WORKER_PASSWORD } = process.env;
if (!API_URL?.trim() || !REGISTER_WORKER_EMAIL?.trim() || !REGISTER_WORKER_PASSWORD?.trim()) {
  throw new Error("Configure API_URL, REGISTER_WORKER_EMAIL, and REGISTER_WORKER_PASSWORD.");
}

export const env: Env = {
  KAFKA_BROKERS: process.env.KAFKA_BROKERS ?? "localhost:9092",
  KAFKA_CLIENT_ID: process.env.KAFKA_CLIENT_ID ?? "register-worker",
  KAFKA_CONSUMER_GROUP: process.env.KAFKA_CONSUMER_GROUP ?? "register-worker",
  API_URL,
  REGISTER_WORKER_EMAIL,
  REGISTER_WORKER_PASSWORD,
};
