import type { ApiConnection } from './settings';

export interface AuthSession {
  token: string;
  expirationTime: number;
}

export interface RegisteredAccount {
  id: string;
  email: string;
  username: string;
}

export interface AccountGateway {
  login(connection: ApiConnection, email: string, password: string): Promise<AuthSession>;
  register(connection: ApiConnection, username: string, email: string, password: string): Promise<RegisteredAccount>;
}

export function sessionExpiresAt(token: string | null): number {
  if (!token) return 0;
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((part) => !part)) return 0;

  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const expiration = typeof payload?.exp === 'number' ? payload.exp * 1000 : 0;
    return Number.isFinite(expiration) ? expiration : 0;
  } catch {
    return 0;
  }
}
