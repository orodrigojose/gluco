import axios from "axios";
import type { AxiosInstance } from "axios";
import { api } from "../api/api.service";
import KafkaService from "../kafka/kafka.service";
import type { AnalysisCompleted } from "../../types/analysis";

type GlucoseRecord = {
  value: number | null;
  source: string;
  message: string;
  note: string | null;
  recommendation: string;
  mealPeriod: string | null;
};

export default class GlicoService {
  private api: AxiosInstance;

  constructor(private readonly kafka: KafkaService) {
    this.api = api;
  }

  public async register(payload: AnalysisCompleted) {
    const record: GlucoseRecord = {
      value: payload.value,
      source: payload.source,
      message: payload.message,
      note: payload.analysis.note,
      recommendation: payload.analysis.recommendation,
      mealPeriod: payload.mealPeriod,
    };

    let responseData: unknown;

    try {
      const { data } = await this.api.post("/glico/", record);
      responseData = data;
    } catch (error) {
      if (!this.isDuplicateRecordError(error) || !(await this.recordAlreadyExists(record))) {
        throw error;
      }
    }

    const notification = {
      ...record,
      replyContext: payload.replyContext,
    };

    await this.kafka.publish(
      `notification.${payload.source.toLowerCase()}.requested`,
      payload.replyContext.chatId?.toString() ?? payload.source.toLowerCase(),
      JSON.stringify(notification),
    );

    return responseData;
  }

  private isDuplicateRecordError(error: unknown): boolean {
    return (
      axios.isAxiosError<{ message?: string }>(error) &&
      error.response?.status === 500 &&
      error.response.data?.message === "Glycemic data already exists for today"
    );
  }

  private async recordAlreadyExists(record: GlucoseRecord): Promise<boolean> {
    const { data } = await this.api.get<{ data?: GlucoseRecord[] }>("/glico/");

    return (
      data.data?.some(
        (existing) =>
          existing.value === record.value &&
          existing.source === record.source &&
          existing.message === record.message &&
          existing.note === record.note &&
          existing.recommendation === record.recommendation &&
          existing.mealPeriod === record.mealPeriod,
      ) ?? false
    );
  }
}
