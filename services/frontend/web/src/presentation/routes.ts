export const HOME_PATH = '/';
export const LOGIN_PATH = '/login';
export const DIARY_PATH = '/diary';
export const SIGN_UP_PARAM = 'sign-up';

export const diarySegments = {
  today: '',
  history: 'history',
  metrics: 'metrics',
  profile: 'profile',
} as const;

export type DiaryPage = keyof typeof diarySegments;

export function matchDiaryPage(pathname: string): DiaryPage {
  const path = pathname.replace(/\/$/, '').toLowerCase();
  return (Object.keys(diarySegments) as DiaryPage[]).find((page) => diaryPath(page) === path) ?? 'today';
}

export function diaryPath(page: DiaryPage = 'today') {
  const segment = diarySegments[page];
  return segment ? `${DIARY_PATH}/${segment}` : DIARY_PATH;
}

const diaryPaths = (Object.keys(diarySegments) as DiaryPage[]).map((page) => diaryPath(page));

export function diaryReturnPath(state: unknown) {
  if (!state || typeof state !== 'object' || !('from' in state) || typeof state.from !== 'string') {
    return DIARY_PATH;
  }
  const requested = state.from.replace(/\/$/, '').toLowerCase();
  return diaryPaths.includes(requested) ? requested : DIARY_PATH;
}

export const legacyDiaryPaths = [
  { from: '/diario', to: diaryPath() },
  { from: '/diario/historico', to: diaryPath('history') },
  { from: '/diario/metricas', to: diaryPath('metrics') },
  { from: '/diario/perfil', to: diaryPath('profile') },
  { from: '/diario/perfil/editar', to: diaryPath('profile') },
  { from: '/diary/profile/edit', to: diaryPath('profile') },
];
