import GeminiAi from "../../ai/gemini";
import {
  InvalidMessageError,
  type MessagePublisher,
  type QueueBody,
} from "../../types";

type AnalysisRequest = {
  source: QueueBody["source"];
  message: string;
  replyContext?: QueueBody["replyContext"];
};

function parseJson<T>(value: string, label: string): T {
  if (!value.trim()) {
    throw new InvalidMessageError(`${label} is empty`);
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    throw new InvalidMessageError(`${label} is not valid JSON`);
  }
}

export default class AnalyzeService {
  private readonly geminiAi = new GeminiAi();

  constructor(private readonly publisher: MessagePublisher) {}

  public async run(gluco: string) {
    const input = parseJson<AnalysisRequest>(gluco, "Analysis request");

    if (!input.source || !input.message) {
      throw new InvalidMessageError("Analysis request is missing source or message");
    }

    const outputText = (
      await this.geminiAi.interact(gluco)
    ).output_text;

    if (outputText === undefined) throw new Error("Gemini response did not contain output text");

    const aiAnalysis = parseJson<QueueBody["analysis"] & {
      value: QueueBody["value"];
      mealPeriod: QueueBody["mealPeriod"];
    }>(outputText, "Gemini response");

    const data: QueueBody = {
      source: input.source,
      value: aiAnalysis.value,
      message: input.message,
      mealPeriod: aiAnalysis.mealPeriod,
      analysis: {
        recommendation: aiAnalysis.recommendation,
        note: aiAnalysis.note,
      },
      replyContext: {
        messageId: input.replyContext?.messageId,
        chatId: input.replyContext?.chatId,
      },
    };

    await this.publisher.publish(
      "analysis.completed",
      data.replyContext?.chatId?.toString() ?? data.source,
      JSON.stringify(data),
    );
  }
}