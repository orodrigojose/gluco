import type KafkaService from "../services/kafka.service";

declare module "fastify" {
  interface FastifyInstance {
    kafka: KafkaService;
  }
}
