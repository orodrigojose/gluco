import type { FastifyInstance } from "fastify";
import { WebhookController } from "../controllers/webhook.controller";
import WebHookService from "../services/webhook.service";

export const webhookRoutes = async (fastify: FastifyInstance) => {
  const service = new WebHookService(fastify.kafka);
  const controller = new WebhookController(service);

  fastify.post("/gluco", controller.registerGluco);
};
