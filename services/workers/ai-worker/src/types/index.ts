export type Prompt = {
  model: string;
  input: string;
};

export type Env = {
  KAFKA_BROKERS: string;
  KAFKA_CLIENT_ID: string;
  KAFKA_CONSUMER_GROUP: string;
  GEMINI_API_KEY: string;
  API_URL: string;
};

export type MessageHandler = (message: string) => Promise<void>;

export type MessagePublisher = {
  publish(topic: string, key: string, value: string): Promise<void>;
};

export class InvalidMessageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidMessageError";
  }
}

export enum Source {
  TELEGRAM = "TELEGRAM",
  WHATSAPP = "WHATSAPP",
  DISCORD = "DISCORD",
}

export enum MealPeriod {
  BREAKFAST = "BREAKFAST",
  LUNCH = "LUNCH",
  SNACK = "SNACK",
  DINNER = "DINNER",
}

export type MealMeasurements = {
  beforeMeal: number | null;
  afterMeal: number | null;
  insulinUnits: number | null;
};

export type Glico = MealMeasurements & {
  source: Source;
  value: number;
  message: string;
  note: string;
  recommendation: string;
  mealPeriod: MealPeriod;
};

export type QueueBody = MealMeasurements & {
  source: Source,
  value: number | null,
  message: string,
  mealPeriod: MealPeriod | null,

  analysis: {
    recommendation: string,
    note: string | null,
  }

  replyContext?: {
    messageId?: number
    chatId?: number
  }
}
