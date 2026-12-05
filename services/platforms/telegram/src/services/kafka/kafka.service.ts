import {
  ConsumerUseCase,
  type MessageHandler,
} from "../../config/kafka/consumer";

export class KafkaService {
  private readonly consumer = new ConsumerUseCase();

  async start(topic: string, handler: MessageHandler) {
    await this.consumer.execute(topic, handler);
  }

  async shutdown() {
    await this.consumer.disconnect();
  }
}