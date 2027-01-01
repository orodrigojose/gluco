import { Brand } from './Brand';
import type { DiaryPage } from '../routes';
import './DiarySkeleton.css';

function SkeletonLines() {
  return <div className="skeleton-lines"><span className="skeleton-block" /><span className="skeleton-block" /></div>;
}

function TodaySkeleton() {
  return (
    <div className="skeleton-today-grid">
      <div className="skeleton-stack">
        <div className="skeleton-card skeleton-latest">
          <div className="skeleton-block skeleton-label" />
          <div className="skeleton-block skeleton-number" />
          <div className="skeleton-block skeleton-caption" />
          <div className="skeleton-block skeleton-note" />
        </div>
        <div className="skeleton-card skeleton-summary"><SkeletonLines /></div>
      </div>
      <div className="skeleton-stack">
        <SkeletonLines />
        <div className="skeleton-trail">
          {[0, 1, 2].map((stop) => (
            <div className="skeleton-meal" key={stop}>
              <div className="skeleton-block skeleton-marker" />
              <div className="skeleton-card"><SkeletonLines /></div>
            </div>
          ))}
        </div>
        <div className="skeleton-card"><SkeletonLines /></div>
      </div>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <>
      <div className="skeleton-card skeleton-history-guide">
        <SkeletonLines /><div className="skeleton-block skeleton-guide-art" />
      </div>
      <div className="skeleton-history-grid">
        <div className="skeleton-card skeleton-stack">
          <div className="skeleton-tabs">
            {[0, 1, 2].map((tab) => <div className="skeleton-block" key={tab} />)}
          </div>
          <div className="skeleton-block skeleton-caption" />
          <div className="skeleton-calendar">
            {Array.from({ length: 35 }, (_, day) => <div className="skeleton-block" key={day} />)}
          </div>
        </div>
        <div className="skeleton-card skeleton-list">
          {[0, 1, 2, 3].map((row) => <SkeletonLines key={row} />)}
        </div>
      </div>
    </>
  );
}

function MetricsSkeleton() {
  return (
    <>
      <div className="skeleton-period"><div className="skeleton-block skeleton-caption" /><div className="skeleton-block skeleton-control" /></div>
      <div className="skeleton-kpis">
        {[0, 1, 2].map((card) => (
          <div className="skeleton-card" key={card}><div className="skeleton-block skeleton-metric" /><SkeletonLines /></div>
        ))}
      </div>
      <div className="skeleton-metrics-grid">
        <div className="skeleton-card skeleton-stack">
          <SkeletonLines />
          <div className="skeleton-chart">
            {[0, 1, 2].map((line) => <div className="skeleton-block" key={line} />)}
          </div>
          <div className="skeleton-period"><SkeletonLines /><SkeletonLines /></div>
        </div>
        <div className="skeleton-stack">
          <div className="skeleton-card skeleton-list"><SkeletonLines /><SkeletonLines /><SkeletonLines /></div>
          <div className="skeleton-card"><SkeletonLines /></div>
        </div>
      </div>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <div className="skeleton-profile-grid">
      <div className="skeleton-card skeleton-profile-card">
        <div className="skeleton-block skeleton-cover" />
        <div className="skeleton-block skeleton-avatar" />
        <SkeletonLines />
      </div>
      <div className="skeleton-card skeleton-list"><SkeletonLines /><SkeletonLines /><SkeletonLines /></div>
    </div>
  );
}

export function DiarySkeleton({ page }: { page: DiaryPage }) {
  return (
    <div className="diary-skeleton" data-skeleton-page={page} aria-hidden="true">
      <div className="skeleton-heading">
        <div className="skeleton-block skeleton-label" />
        <div className="skeleton-block skeleton-title" />
        <div className="skeleton-block skeleton-caption" />
      </div>
      {page === 'today' && <TodaySkeleton />}
      {page === 'history' && <HistorySkeleton />}
      {page === 'metrics' && <MetricsSkeleton />}
      {page === 'profile' && <ProfileSkeleton />}
    </div>
  );
}

export function DiaryBootSkeleton({ page }: { page: DiaryPage }) {
  return (
    <div className="diary-boot">
      <div className="diary-boot-sidebar" aria-hidden="true">
        <Brand />
        <div className="diary-boot-nav">
          {[0, 1, 2, 3].map((item) => <div className="skeleton-block" key={item} />)}
        </div>
      </div>
      <div>
        <div className="diary-boot-topbar" aria-hidden="true"><Brand /></div>
        <main className="diary-boot-main">
          <p className="visually-hidden" role="status">Carregando diário…</p>
          <DiarySkeleton page={page} />
        </main>
      </div>
    </div>
  );
}
