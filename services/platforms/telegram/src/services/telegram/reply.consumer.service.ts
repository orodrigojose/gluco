import { KafkaService } from "../kafka/kafka.service";

const TOPIC = "notification.telegram.requested";

type TelegramNotification = {
  saved?: boolean;
  analysis?: { recommendation?: unknown };
  recommendation?: unknown;
  replyContext?: {
    chatId?: unknown;
    messageId?: unknown;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseNotification(content: string) {
  let parsed: unknown;

  try {
    parsed = JSON.parse(content);
  } catch {
    console.error("Discarding invalid Telegram notification: malformed JSON");
    return undefined;
  }

  if (!isRecord(parsed)) {
    console.error("Discarding invalid Telegram notification: expected an object");
    return undefined;
  }

  const notification = parsed as TelegramNotification;
  const recommendation = isRecord(notification.analysis)
    ? notification.analysis.recommendation
    : notification.recommendation;
  const replyContext = isRecord(notification.replyContext)
    ? notification.replyContext
    : undefined;
  const chatId = replyContext?.chatId;
  const messageId = replyContext?.messageId;

  if (typeof recommendation !== "string" || recommendation.trim().length === 0) {
    console.error("Discarding invalid Telegram notification: missing recommendation");
    return undefined;
  }

  if (typeof chatId !== "number") {
    console.error("Discarding Telegram notification: missing replyContext.chatId");
    return undefined;
  }

  return {
    chatId,
    messageId: typeof messageId === "number" ? messageId : undefined,
    text: notification.saved === true ? `Registro salvo.\n\n${recommendation}` : recommendation,
  };
}

export const startTelegramReplyConsumer = async (bot: {
  telegram: {
    sendMessage: (
      chatId: number,
      text: string,
      options?: { reply_parameters?: { message_id: number } },
    ) => Promise<unknown>;
  };
}) => {
  const kafkaService = new KafkaService();

  await kafkaService.start(TOPIC, async (content) => {
    const notification = parseNotification(content);
    if (!notification) return;

    const sendOptions = notification.messageId
      ? { reply_parameters: { message_id: notification.messageId } }
      : undefined;

    await bot.telegram.sendMessage(
      notification.chatId,
      notification.text,
      sendOptions,
    );
  });

  console.log(`Waiting for messages in Kafka topic ${TOPIC}`);
  return kafkaService;
};
