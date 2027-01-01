import type { ComponentProps } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DIARY_PATH, diarySegments } from '../routes';
import { Dashboard } from './Dashboard';
import { HistoryPage, MetricsPage, ProfilePage, TodayPage } from './DashboardPages';

export default function DashboardRoute(props: ComponentProps<typeof Dashboard>) {
  return (
    <Routes>
      <Route element={<Dashboard {...props} />}>
        <Route index element={<TodayPage />} />
        <Route path={diarySegments.history} element={<HistoryPage />} />
        <Route path={diarySegments.metrics} element={<MetricsPage />} />
        <Route path={diarySegments.profile} element={<ProfilePage />} />
        <Route path="*" element={<Navigate to={DIARY_PATH} replace />} />
      </Route>
    </Routes>
  );
}
