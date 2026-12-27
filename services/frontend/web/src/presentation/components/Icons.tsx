import {
  Apple, ArrowRight, Coffee, Globe, MessageCircle, Minus, Moon, Send,
  TrendingDown, TrendingUp, Utensils,
} from 'lucide-react';
import type { MealPeriod, Source } from '../../domain/glucose';
import type { TrendInsight } from '../glucoseFormatter';

const mealIcons = { BREAKFAST: Coffee, LUNCH: Utensils, SNACK: Apple, DINNER: Moon };
const platformIcons = { WHATSAPP: MessageCircle, TELEGRAM: Send, WEB: Globe };
const trendIcons = { rising: TrendingUp, falling: TrendingDown, stable: ArrowRight, empty: Minus };

export function MealIcon({ period }: { period: MealPeriod }) {
  const Icon = mealIcons[period];
  return <Icon aria-hidden="true" size={16} />;
}

export function PlatformIcon({ source }: { source: Source }) {
  const Icon = platformIcons[source];
  return <Icon aria-hidden="true" size={16} />;
}

export function TrendIcon({ direction }: { direction: TrendInsight['direction'] }) {
  const Icon = trendIcons[direction];
  return <Icon aria-hidden="true" size={20} />;
}
