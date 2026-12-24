import { expect, test } from "bun:test";
import Fastify from "fastify";

test("only authenticated requests publish a glucose reading", async () => {
  const secret = "synthetic-webhook-token-for-auth-test";
  process.env.GLUCO_WEBHOOK_TOKEN = secret;
  const { webhookRoutes } = await import("./webhook.routes");
  const { default: KafkaService } = await import("../services/kafka.service");
  const app = Fastify();
  const messages: { topic: string; key: string; value: string }[] = [];
  const kafka = new KafkaService();
  kafka.publish = async (topic, key, value) => {
    messages.push({ topic, key, value });
  };
  app.decorate("kafka", kafka);
  await app.register(webhookRoutes, { prefix: "/v1/webhook" });
  const request = {
    method: "POST" as const,
    url: "/v1/webhook/gluco",
    payload: { source: "telegram", message: "registro de teste", replyContext: { chatId: 123 } },
  };

  try {
    expect((await app.inject(request)).statusCode).toBe(401);
    expect((await app.inject({
      ...request,
      headers: { authorization: `Bearer ${"x".repeat(secret.length)}` },
    })).statusCode).toBe(401);
    expect(messages).toHaveLength(0);

    expect((await app.inject({
      ...request,
      headers: { authorization: `Bearer ${secret}` },
    })).statusCode).toBe(202);
    expect(messages.map(({ topic, key, value }) => ({ topic, key, payload: JSON.parse(value) }))).toEqual([
      { topic: "analysis.requested", key: "123", payload: { ...request.payload, source: "TELEGRAM" } },
    ]);
  } finally {
    await app.close();
  }
});
