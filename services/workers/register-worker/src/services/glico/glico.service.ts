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
  beforeMeal?: number | null;
  afterMeal?: number | null;
  insulinUnits?: number | null;
  createdAt?: string | null;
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
      beforeMeal: payload.beforeMeal,
      afterMeal: payload.afterMeal,
      insulinUnits: payload.insulinUnits,
    };

    if (!record.mealPeriod) {
      await this.notify(payload, "Informe a refeição e envie a medição novamente.", false);
      return;
    }
    if (record.value == null && record.beforeMeal == null && record.afterMeal == null && record.insulinUnits == null) {
      await this.notify(payload, "Informe a glicemia ou as unidades de insulina aplicadas.", false);
      return;
    }

    let responseData: unknown;

    try {
      const { data } = await this.api.post("/glico/", record);
      responseData = data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        await this.notify(payload, "Já existe um valor diferente registrado nesse campo da refeição.", false);
        return;
      }
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        await this.notify(payload, "A API rejeitou os dados do registro. Confira os valores e envie novamente.", false);
        return;
      }
      if (!this.isDuplicateRecordError(error)) throw error;
      if (!(await this.recordAlreadyExists(record))) {
        await this.notify(payload, "Já existe um registro para essa refeição. Informe se a glicemia foi medida antes ou depois.", false);
        return;
      }
    }

    await this.notify(payload, record.recommendation, true, record);
    return responseData;
  }

  private async notify(payload: AnalysisCompleted, recommendation: string, saved: boolean, record?: GlucoseRecord) {
    await this.kafka.publish(
      `notification.${payload.source.toLowerCase()}.requested`,
      payload.replyContext.chatId?.toString() ?? payload.source.toLowerCase(),
      JSON.stringify({ ...record, recommendation, saved, replyContext: payload.replyContext }),
    );
  }

  private isDuplicateRecordError(error: unknown): boolean {
    return (
      axios.isAxiosError<{ errors?: { error?: string } }>(error) &&
      error.response?.status === 500 &&
      error.response.data?.errors?.error === "Glycemic data already exists for today"
    );
  }

  private async recordAlreadyExists(record: GlucoseRecord): Promise<boolean> {
    const { data } = await this.api.get<{ data?: GlucoseRecord[] }>("/glico/");
    const latest = data.data
      ?.filter((existing) => existing.mealPeriod === record.mealPeriod && existing.createdAt)
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))[0];

    return (
      latest !== undefined &&
      latest.value === record.value &&
      latest.source === record.source &&
      latest.message === record.message &&
      latest.note === record.note &&
      latest.recommendation === record.recommendation
    );
  }
}
