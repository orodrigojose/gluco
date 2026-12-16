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
