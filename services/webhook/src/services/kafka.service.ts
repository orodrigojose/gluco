import { ProducerUseCase } from "../config/kafka/producer.usecase";

export default class KafkaService {
  private readonly producer = new ProducerUseCase();

  async start() {
    await this.producer.connect();
  }

  async publish(topic: string, key: string, value: string) {
    await this.producer.publish(topic, key, value);
  }

  async shutdown() {
    await this.producer.disconnect();
  }
}