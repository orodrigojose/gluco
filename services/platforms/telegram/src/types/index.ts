import { Context as TelegrafContext } from "telegraf";
import type { Message as TelegrafMessage } from "telegraf/types";

export type Message = {
  text?: TelegrafMessage.TextMessage;
  photo?: TelegrafMessage.PhotoMessage;
  video?: TelegrafMessage.VideoMessage;
};

export type Session = {
  messages: Message[];
  mediaGroupIds: string[];
};

export type Context = TelegrafContext & {
  session: Session;
};

export type Env = {
  USER_ID: number;
  BOT_TOKEN: string;
  WEBHOOK_URL: string;
  GLUCO_WEBHOOK_TOKEN: string;
  KAFKA_BROKERS: string;
  KAFKA_CLIENT_ID: string;
  KAFKA_CONSUMER_GROUP: string;
}

export type Command<T = void> = {
  name: string;
  description: string;
  fn: (ctx: Context) => Promise<T>;
};
