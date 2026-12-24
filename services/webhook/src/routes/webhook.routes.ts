import { timingSafeEqual } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { env } from "../config/env";
import { WebhookController } from "../controllers/webhook.controller";
import WebHookService from "../services/webhook.service";

export const webhookRoutes = async (fastify: FastifyInstance) => {
  const service = new WebHookService(fastify.kafka);
  const controller = new WebhookController(service);
  const expectedAuthorization = Buffer.from(`Bearer ${env.GLUCO_WEBHOOK_TOKEN}`);

  fastify.post("/gluco", {
    onRequest: (request, reply, done) => {
      const authorization = Buffer.from(request.headers.authorization ?? "");
      if (authorization.length !== expectedAuthorization.length || !timingSafeEqual(authorization, expectedAuthorization)) {
        reply.code(401).send({ message: "Unauthorized." });
        return;
      }
      done();
    },
  }, controller.registerGluco);
};
