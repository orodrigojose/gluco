import React from 'react';
import type { MealPeriod, Source } from '../../domain/glucose';

interface IconProps {
  size?: number;
  color?: string;
}

export const TodayNavIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20v-9.5z" />
    <path d="M9 21.5V13h6v8.5" />
  </svg>
);

export const CalendarNavIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
    <path d="M16 2.5v4M8 2.5v4M3 9.5h18" />
    <rect x="7" y="13" width="3" height="3" rx="0.6" fill={color} stroke="none" />
    <rect x="12" y="13" width="3" height="3" rx="0.6" fill={color} stroke="none" opacity="0.5" />
  </svg>
);

export const ChartNavIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3v18h18" />
    <path d="M7 15l4-4 3 3 6-7" />
  </svg>
);

export const SettingsNavIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c1.4-3.2 4-4.8 7-4.8s5.6 1.6 7 4.8" />
  </svg>
);

export const LogoutIcon: React.FC<IconProps> = ({ size = 20, color = 'currentColor' }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m3-12 4 4-4 4m4-4H8" />
  </svg>
);

export const FlameIcon: React.FC<IconProps> = ({ size = 18, color = '#EA580C' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2.5C12 2.5 17.5 7.2 17.5 12.6C17.5 16.4 15 19.5 12 21C9 19.5 6.5 16.4 6.5 12.6C6.5 10.4 7.4 8.4 8.6 6.8C8.6 6.8 9 9.5 10.7 10C10 7.2 12 2.5 12 2.5Z"
      fill={color}
    />
  </svg>
);

export const DropIcon: React.FC<IconProps> = ({ size = 18, color = '#0B2C9F' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3C12 3 6 10.3 6 14.7C6 18.2 8.7 21 12 21C15.3 21 18 18.2 18 14.7C18 10.3 12 3 12 3Z"
      fill={color}
    />
  </svg>
);

export const HeartPulseIcon: React.FC<IconProps> = ({ size = 18, color = '#16A34A' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 18, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const RefreshIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 14, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const SparkIcon: React.FC<IconProps> = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
  </svg>
);

export const TrendIcon: React.FC<{
  direction: 'rising' | 'falling' | 'stable' | 'empty';
  size?: number;
  color?: string;
}> = ({ direction, size = 24, color = 'currentColor' }) => {
  if (direction === 'rising') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    );
  }
  if (direction === 'falling') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7l6 6 4-4 8 8" />
        <path d="M15 17h6v-6" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h16" />
      <path d="M16 8l4 4-4 4" />
    </svg>
  );
};

export const MealIcon: React.FC<{
  period: MealPeriod;
  size?: number;
  color?: string;
}> = ({ period, size = 20, color = 'currentColor' }) => {
  if (period === 'BREAKFAST') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 8h1.5a2.5 2.5 0 0 1 0 5H17" />
        <path d="M4 8h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8z" />
        <path d="M7 3v2M11 3v2M15 3v2" />
      </svg>
    );
  }
  if (period === 'LUNCH') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18" />
        <path d="M16 3v18M16 3c2.5 0 4 2.5 4 6s-1.5 5-4 5" />
      </svg>
    );
  }
  if (period === 'SNACK') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 6c2-2.2 5-2 6 0 2 4.5-1.2 12-4.5 13-1 .3-1.5 0-1.5 0s-.5.3-1.5 0C7.2 18 4 10.5 6 6c1-2 4-2.2 6 0z" />
        <path d="M12 6c0-2 1-3 2.5-3.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </svg>
  );
};

export const PlatformIcon: React.FC<{ source: Source; size?: number }> = ({
  source,
  size = 18,
}) => {
  if (source === 'WHATSAPP') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#16A34A" />
        <path
          d="M8.5 8.8C8.8 8.2 9.2 8.2 9.6 8.2C9.9 8.2 10.2 8.4 10.4 8.9L11 10.2C11.1 10.5 11 10.8 10.8 11L10.3 11.5C10.8 12.4 11.6 13.2 12.5 13.7L13 13.2C13.2 13 13.5 12.9 13.8 13L15.1 13.6C15.6 13.8 15.8 14.1 15.8 14.4C15.8 14.8 15.6 15.4 14.8 15.8C13.8 16.2 12.1 15.8 10.2 13.9C8.3 12 7.9 10.3 8.5 8.8Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (source === 'TELEGRAM') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#0284C7" />
        <path
          d="M16.8 7.5L6.8 11.4C6.2 11.6 6.2 12.2 6.8 12.4L9.3 13.2L15.1 9.6C15.4 9.4 15.6 9.6 15.3 9.9L10.6 14.1L10.4 16.7C10.7 16.7 10.9 16.5 11.1 16.3L12.5 15L15.1 16.9C15.6 17.2 16 17 16.1 16.4L17.6 8.3C17.8 7.6 17.3 7.3 16.8 7.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" fill="#0B2C9F" />
      <circle cx="12" cy="12" r="6" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M6 12h12M12 6c1.7 2 1.7 10 0 12-1.7-2-1.7-10 0-12z" stroke="#FFFFFF" strokeWidth="1.3" />
    </svg>
  );
};
