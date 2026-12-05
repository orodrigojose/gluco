import type { Consumer } from "kafkajs";
import { kafka } from "./kafka";
import { env } from "../env";

export type MessageHandler = (content: string) => Promise<void>;

export class ConsumerUseCase {
  private readonly consumer: Consumer;
  private connected = false;

  constructor() {
    this.consumer = kafka.consumer({
      groupId: env.KAFKA_CONSUMER_GROUP,
    });
  }

  async execute(topic: string, handler: MessageHandler) {
    if (this.connected) throw new Error("Kafka consumer is already running.");

    await this.consumer.connect();
    this.connected = true;

    await this.consumer.subscribe({ topic, fromBeginning: false });

    await this.consumer.run({
      eachMessage: async ({ message, partition }) => {
        if (!message.value) return;

        const content = message.value.toString("utf-8");

        try {
          await handler(content);
        } catch (error) {
          console.error("Kafka message handler failed", {
            topic,
            partition,
            offset: message.offset,
            error: error instanceof Error ? error.message : String(error),
            payload: content,
          });

          throw error;
        }
      },
    });
  }

  async disconnect() {
    if (!this.connected) return;

    await this.consumer.disconnect();
    this.connected = false;
  }
}