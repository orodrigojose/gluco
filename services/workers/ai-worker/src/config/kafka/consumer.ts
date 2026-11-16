import type { Consumer } from "kafkajs";
import { env } from "../env";
import { InvalidMessageError, type MessageHandler } from "../../types";
import { kafka } from "./kafka";

export class ConsumerUseCase {
  private readonly consumer: Consumer;
  private connected = false;

  constructor() {
    this.consumer = kafka.consumer({
      groupId: env.KAFKA_CONSUMER_GROUP,
    });
  }

  async consume(topic: string, handler: MessageHandler) {
    if (this.connected) {
      throw new Error("Kafka consumer is already running");
    }

    await this.consumer.connect();
    this.connected = true;

    await this.consumer.subscribe({
      topic,
      fromBeginning: false,
    });

    await this.consumer.run({
      eachMessage: async ({ message, partition }) => {
        if (!message.value) return;

        const content = message.value.toString("utf8");

        try {
          await handler(content);
        } catch (error) {
          if (error instanceof InvalidMessageError) {
            console.error("Skipping invalid Kafka message", {
              topic,
              partition,
              offset: message.offset,
              error: error.message,
              payload: content,
            });
            return;
          }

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