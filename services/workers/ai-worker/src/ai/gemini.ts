import { GoogleGenAI } from "@google/genai";
import prompt from "../config/ai/prompt";
import { env } from "../config/env";

import type { Prompt } from "../types";

export default class GeminiAi {
  private readonly prompt: Prompt;
  private core: GoogleGenAI;

  constructor() {
    this.core = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    this.prompt = prompt;
  }

  public async interact(gluco: string) {
    return this.core.interactions.create({
      ...this.prompt,
      input: this.prompt.input + gluco,
    });
  }
}
