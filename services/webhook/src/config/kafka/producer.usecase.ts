import { Partitioners, type Producer } from "kafkajs";
import { kafka } from "./kafka";

export class ProducerUseCase {
  private readonly producer: Producer;
  private connected = false;

  constructor() {
    this.producer = kafka.producer({
      createPartitioner: Partitioners.LegacyPartitioner,
    });
  }


  async connect() {
    if (this.connected) return;

    await this.producer.connect();
    this.connected = true;
  }

  async publish(topic: string, key: string, value: string) {
    if (!this.connected) {
      throw new Error("Kafka producer is not connected");
    }

    await this.producer.send({
      topic,
      messages: [{ key, value }],
    });
  }

  async disconnect() {
    if (!this.connected) return;

    await this.producer.disconnect();
    this.connected = false;
  }
}