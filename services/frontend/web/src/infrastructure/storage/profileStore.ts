import type { LocalProfile, ProfileStore } from '../../application/profile';

const profileKey = (email: string) => `gluco.profile.${email.toLowerCase()}`;

function loadProfile(email: string): LocalProfile {
  const fallback = {
    name: email.split('@')[0].split(/[._-]+/).filter(Boolean)
      .map((part) => part[0].toLocaleUpperCase('pt-BR') + part.slice(1)).join(' ') || 'Minha conta',
    avatar: 1,
  };
  try {
    const profile = JSON.parse(localStorage.getItem(profileKey(email)) ?? 'null') as Partial<LocalProfile> | null;
    return {
      name: typeof profile?.name === 'string' && profile.name.trim() ? profile.name : fallback.name,
      avatar: typeof profile?.avatar === 'number' && Number.isInteger(profile.avatar) &&
        profile.avatar >= 0 && profile.avatar < 6 ? profile.avatar : fallback.avatar,
    };
  } catch {
    return fallback;
  }
}

export const profileStore: ProfileStore = { load: loadProfile };
