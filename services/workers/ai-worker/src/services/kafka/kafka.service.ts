import { ConsumerUseCase } from "../../config/kafka/consumer";
import { ProducerUseCase } from "../../config/kafka/producer";
import type { MessageHandler } from "../../types";

export default class KafkaService {
  private readonly producer = new ProducerUseCase();
  private readonly consumer = new ConsumerUseCase();

  async start(topic: string, handler: MessageHandler) {
    await this.producer.connect();
    await this.consumer.consume(topic, handler);
  }

  async publish(topic: string, key: string, value: string) {
    await this.producer.publish(topic, key, value);
  }

  async shutdown() {
    await Promise.all([
      this.consumer.disconnect(),
      this.producer.disconnect(),
    ]);
  }
}