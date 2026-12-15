import type { Telegraf } from "telegraf";
import webhookService from "../../services/webhook/webhook.service";
import type { WebHookData } from "../../services/webhook/type";

function validateMessage(text: string) {
  const normalized = text.toLowerCase();
  const hasHiLow = /\b(hi|low)\b/i.test(normalized);
  const hasGlycemiaStatus = /\b(hipoglicemia|hipo|hiperglicemia|hiper)\b/i.test(
    normalized,
  );

  const hasNumber = /\d+/.test(normalized);

  return {
    validated: hasHiLow || hasGlycemiaStatus || hasNumber,
    hasHiLow,
    hasGlycemiaStatus,
    hasNumber,
  };
}

export function registerTextListener(bot: Telegraf) {
  bot.on("text", async (ctx, next) => {
    try {
      const text = ctx.message.text;
      const validation = validateMessage(text);

      if (!validation.validated) return next();

      const data: WebHookData = {
        source: "telegram",
        message: text,
        replyContext: {
          chatId: ctx.chat.id,
          messageId: ctx.message.message_id,
        },
      };

      const response = await webhookService.send(data);

      await ctx.reply(response.message, {
        reply_parameters: {
          message_id: ctx.message.message_id,
        },
      });
    } catch (err) {
      console.error(err);
      ctx.reply("An trouble occurred while recording blood glucose... 😭");
    }
  });

  bot.on("message", async (ctx) => {
    await ctx.reply(
      "Não entendi esse formato. 💙\n\n" +
        "Tente enviar algo como:\n" +
        "• *110 mg/dL antes do almoço*\n" +
        "• *145 mg/dL depois do almoço*\n" +
        "• *Apliquei 2,5 unidades de insulina no almoço*",
      { parse_mode: "Markdown" },
    );
  });
}
