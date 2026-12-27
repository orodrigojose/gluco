import { lazy, Suspense } from 'react';
import type { ComponentProps } from 'react';
import { ReadingsLoading } from '../components/ReadingsLoading';

const Dashboard = lazy(async () => {
  const { Dashboard } = await import('./Dashboard');
  return { default: Dashboard };
});

export function DashboardRoute(props: ComponentProps<typeof Dashboard>) {
  return (
    <Suspense fallback={
      <div className="gluco-shell">
        <main className="main-content">
          <ReadingsLoading view="today" loading compact={false} loadedCount={null} />
        </main>
      </div>
    }>
      <Dashboard {...props} />
    </Suspense>
  );
}
