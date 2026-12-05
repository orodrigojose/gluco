import type { FastifyReply, FastifyRequest } from "fastify";
import WebHookService from "../services/webhook.service";
import type { GlucoIntegration, Source } from "../types";

const sources: Source[] = ["telegram", "whatsapp", "discord"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGlucoIntegration(value: unknown): value is GlucoIntegration {
  if (!isRecord(value)) return false;
  if (!sources.includes(value.source as Source)) return false;

  if (typeof value.message !== "string" || value.message.trim().length === 0) {
    return false;
  }

  const replyContext = value.replyContext;

  if (replyContext === undefined) return true;
  if (!isRecord(replyContext)) return false;

  return ["chatId", "messageId"].every((field) => {
    const fieldValue = replyContext[field];
    return fieldValue === undefined || typeof fieldValue === "number";
  });
}

export class WebhookController {
  constructor(private service: WebHookService) {}

  registerGluco = async (request: FastifyRequest, reply: FastifyReply) => {
    const glucoAnalysis: unknown = request.body;
    if (!isGlucoIntegration(glucoAnalysis)) {
      return reply.status(400).send({ message: "Invalid glucose analysis payload." });
    }

    const response = await this.service.sendGlucoToQueue(glucoAnalysis);

    return reply.status(202).send(response);
  };
}
