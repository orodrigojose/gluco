import AnalyzeService from "./services/analyze/analyze.service";
import KafkaService from "./services/kafka/kafka.service";

const kafkaService = new KafkaService();
const analyzeService = new AnalyzeService(kafkaService);

await kafkaService.start("analysis.requested", (message) =>
	analyzeService.run(message),
);

const shutdown = async () => {
	await kafkaService.shutdown();
};

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
