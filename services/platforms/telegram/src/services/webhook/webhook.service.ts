import axios from "axios";
import { env } from "../../config/env";
import type { WebHookData } from "./type";

class WebHookService {
  async send(body: WebHookData) {
    try {
      const { data } = await axios.post(env.WEBHOOK_URL, body, {
        headers: { Authorization: `Bearer ${env.GLUCO_WEBHOOK_TOKEN}` },
        timeout: 10_000,
        maxRedirects: 0,
      });
      return data;
    } catch (error) {
      if (!axios.isAxiosError(error)) throw error;
      const status = error.response?.status;
      throw new Error(`Gluco webhook request failed${status ? ` (HTTP ${status})` : ""}.`);
    }
  }
}

export default new WebHookService();
