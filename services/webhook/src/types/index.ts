export type Source = "telegram" | "whatsapp" | "discord";

export type GlucoIntegration = {
  source: Source,
  message: string,
  replyContext?: {
    chatId?: number;
    messageId?: number;
  };
}

export type Env = {
  KAFKA_BROKERS: string,
  KAFKA_CLIENT_ID: string,
  GLUCO_WEBHOOK_TOKEN: string,
};
