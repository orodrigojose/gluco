export interface LocalProfile {
  name: string;
  avatar: number;
}

export interface ProfileStore {
  load(email: string): LocalProfile;
}
