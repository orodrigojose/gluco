import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { env } from "../../config/env";

const config: AxiosRequestConfig = {
  baseURL: env.API_URL,
  timeout: 10000,
  maxRedirects: 0,
  headers: {
    "Content-type": "application/json",
    Accept: "application/json",
  },
};

type Session = { token: string; refreshAt: number };
type RetriableRequest = InternalAxiosRequestConfig & { retriedAuthentication?: boolean };

const loginClient = axios.create(config);
export const api = axios.create(config);
let session: Session | undefined;
let pendingLogin: Promise<Session> | undefined;

async function login(): Promise<Session> {
  const startedAt = Date.now();
  try {
    const { data: response } = await loginClient.post("/auth/login", {
      email: env.REGISTER_WORKER_EMAIL,
      password: env.REGISTER_WORKER_PASSWORD,
    });
    const token = response?.data?.token;
    const duration = response?.data?.expirationTime;
    if (typeof token !== "string" || !token || !Number.isSafeInteger(duration) || duration <= 0) {
      throw new Error("The Gluco API returned an invalid register-worker session.");
    }
    return { token, refreshAt: startedAt + duration - Math.min(30_000, duration / 10) };
  } catch (error) {
    if (!axios.isAxiosError(error)) throw error;
    const status = error.response?.status;
    throw new Error(`Register-worker login failed${status ? ` (HTTP ${status})` : ""}.`);
  }
}

async function getSession(): Promise<Session> {
  if (session && Date.now() < session.refreshAt) return session;
  pendingLogin ??= login().then((next) => {
    session = next;
    return next;
  }).finally(() => {
    pendingLogin = undefined;
  });
  return pendingLogin;
}

api.interceptors.request.use(async (request) => {
  request.headers.set("Authorization", `Bearer ${(await getSession()).token}`);
  return request;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) throw error;
  const request = error.config as RetriableRequest | undefined;
  const authorization = request?.headers.get("Authorization");
  request?.headers.delete("Authorization");
  error.request = undefined;
  if (error.response) error.response.request = undefined;
  if (session && error.response?.status === 401 && authorization === `Bearer ${session.token}`) {
    session = undefined;
  }
  if (!request || error.response?.status !== 401 || request.retriedAuthentication) throw error;
  request.retriedAuthentication = true;
  return api.request(request);
});
