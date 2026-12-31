import type {
  SubscriptionCategory,
  SubscriptionFrequency,
} from '../types/subscription';

export interface Preset {
  key: string;
  name: string;
  category: SubscriptionCategory;
  frequency: SubscriptionFrequency;
}

export const PRESETS: Preset[] = [
  { key: 'netflix', name: 'Netflix', category: 'entertainment', frequency: 'monthly' },
  { key: 'prime', name: 'Amazon Prime', category: 'entertainment', frequency: 'yearly' },
  { key: 'hotstar', name: 'JioHotstar', category: 'entertainment', frequency: 'monthly' },
  { key: 'youtube', name: 'YouTube Premium', category: 'entertainment', frequency: 'monthly' },
  { key: 'spotify', name: 'Spotify', category: 'entertainment', frequency: 'monthly' },
  { key: 'applemusic', name: 'Apple Music', category: 'entertainment', frequency: 'monthly' },
  { key: 'chatgpt', name: 'ChatGPT Plus', category: 'productivity', frequency: 'monthly' },
  { key: 'claude', name: 'Claude Pro', category: 'productivity', frequency: 'monthly' },
  { key: 'copilot', name: 'GitHub Copilot', category: 'productivity', frequency: 'monthly' },
  { key: 'notion', name: 'Notion', category: 'productivity', frequency: 'monthly' },
  { key: 'canva', name: 'Canva Pro', category: 'productivity', frequency: 'monthly' },
  { key: 'figma', name: 'Figma Pro', category: 'productivity', frequency: 'monthly' },
  { key: 'office', name: 'Microsoft 365', category: 'productivity', frequency: 'yearly' },
  { key: 'googleone', name: 'Google One', category: 'other', frequency: 'monthly' },
  { key: 'icloud', name: 'iCloud+', category: 'other', frequency: 'monthly' },
  { key: 'dropbox', name: 'Dropbox', category: 'other', frequency: 'monthly' },
  { key: 'duolingo', name: 'Duolingo', category: 'education', frequency: 'yearly' },
  { key: 'coursera', name: 'Coursera', category: 'education', frequency: 'monthly' },
  { key: 'linkedin', name: 'LinkedIn Premium', category: 'education', frequency: 'monthly' },
  { key: 'gym', name: 'Gym membership', category: 'health', frequency: 'monthly' },
  { key: 'gamepass', name: 'Xbox Game Pass', category: 'entertainment', frequency: 'monthly' },
  { key: 'psplus', name: 'PlayStation Plus', category: 'entertainment', frequency: 'yearly' },
  { key: 'news', name: 'News subscription', category: 'other', frequency: 'monthly' },
  { key: 'grammarly', name: 'Grammarly', category: 'productivity', frequency: 'yearly' },
  { key: 'headspace', name: 'Headspace', category: 'health', frequency: 'yearly' },
];