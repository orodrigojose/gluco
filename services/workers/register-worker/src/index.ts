import KafkaService from "./services/kafka/kafka.service";
import GlicoService from "./services/glico/glico.service";
import { AnalysisCompleted } from "./types/analysis";
import { InvalidMessageError } from "./types";

const kafkaService = new KafkaService();
const glicoService = new GlicoService(kafkaService);

await kafkaService.start("analysis.completed", async (message) => {
  if (!message.trim()) throw new InvalidMessageError("Kafka message is empty");

  let payload: unknown;

  try {
    payload = JSON.parse(message);
  } catch {
    throw new InvalidMessageError("Kafka message is not valid JSON");
  }

  const result = AnalysisCompleted.safeParse(payload);

  if (!result.success) throw new InvalidMessageError("Kafka message does not match AnalysisCompleted");

  const aiAnalysis = result.data;

  await glicoService.register({
    ...aiAnalysis,
  });
});

const shutdown = async () => {
  await kafkaService.shutdown();
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);