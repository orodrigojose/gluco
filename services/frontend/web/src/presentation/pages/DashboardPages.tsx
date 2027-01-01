import { useOutletContext } from 'react-router-dom';
import type { LocalProfile } from '../../application/profile';
import type { GlucoseRecord } from '../../domain/glucose';
import { TodayView } from './TodayView';
import { WeeklyView } from './WeeklyView';
import { MetricsView } from './MetricsView';
import { ProfileView } from './ProfileView';

export interface DashboardContext {
  records: GlucoseRecord[];
  hasLoaded: boolean;
  profile: LocalProfile;
  email: string;
  onAdd: () => void;
  onDelete: (id: string) => Promise<void>;
  onLogout: () => void;
}

export function TodayPage() {
  const { records, hasLoaded, profile, onAdd, onDelete } = useOutletContext<DashboardContext>();
  return hasLoaded && <TodayView records={records} name={profile.name.split(' ')[0]} onAdd={onAdd} onDelete={onDelete} />;
}

export function HistoryPage() {
  const { records, hasLoaded } = useOutletContext<DashboardContext>();
  return hasLoaded && <WeeklyView records={records} />;
}

export function MetricsPage() {
  const { records, hasLoaded } = useOutletContext<DashboardContext>();
  return hasLoaded && <MetricsView records={records} />;
}

export function ProfilePage() {
  const { profile, email, onLogout } = useOutletContext<DashboardContext>();
  return <ProfileView profile={profile} email={email} onLogout={onLogout} />;
}
