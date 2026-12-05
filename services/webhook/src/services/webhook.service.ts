import KafkaService from "./kafka.service";
import type { GlucoIntegration } from "../types";

const ANALYSIS_REQUESTED_TOPIC = "analysis.requested";

export default class WebHookService {
  constructor(private readonly kafka: KafkaService) {}

  sendGlucoToQueue = async (gluco: GlucoIntegration) => {
    const payload = {
      ...gluco,
      source: gluco.source.toUpperCase(),
    };
    const key = gluco.replyContext?.chatId?.toString() ?? payload.source;

    await this.kafka.publish(
      ANALYSIS_REQUESTED_TOPIC,
      key,
      JSON.stringify(payload),
    );

    return { message: "Registro recebido e enviado para análise." };
  }
}
