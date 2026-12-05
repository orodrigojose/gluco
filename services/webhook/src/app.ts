import Fastify from "fastify";
import { webhookRoutes } from "./routes/webhook.routes";
import KafkaService from "./services/kafka.service";

const app = Fastify({ logger: true });
const kafkaService = new KafkaService();

app.decorate("kafka", kafkaService);
app.addHook("onReady", async () => kafkaService.start());
app.addHook("onClose", async () => kafkaService.shutdown());

await app.register(webhookRoutes, { prefix: "/v1/webhook" });

export { app };
