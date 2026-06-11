export type ExpenseCategory =
  | 'food_dining'
  | 'transportation'
  | 'shopping'
  | 'entertainment'
  | 'bills_utilities'
  | 'health_medical'
  | 'education'
  | 'travel'
  | 'groceries'
  | 'subscriptions'
  | 'personal_care'
  | 'gifts_donations'
  | 'investments'
  | 'rent_housing'
  | 'other';

export interface CategoryMeta {
  label: string;
  icon: string;
  color: string;
  bgColor: string;
}

export const CATEGORIES: Record<ExpenseCategory, CategoryMeta> = {
  food_dining: {
    label: 'Food & Dining',
    icon: '🍽️',
    color: '#f97316',
    bgColor: 'rgba(249,115,22,0.15)',
  },
  transportation: {
    label: 'Transportation',
    icon: '🚗',
    color: '#3b82f6',
    bgColor: 'rgba(59,130,246,0.15)',
  },
  shopping: {
    label: 'Shopping',
    icon: '🛍️',
    color: '#ec4899',
    bgColor: 'rgba(236,72,153,0.15)',
  },
  entertainment: {
    label: 'Entertainment',
    icon: '🎬',
    color: '#a855f7',
    bgColor: 'rgba(168,85,247,0.15)',
  },
  bills_utilities: {
    label: 'Bills & Utilities',
    icon: '💡',
    color: '#eab308',
    bgColor: 'rgba(234,179,8,0.15)',
  },
  health_medical: {
    label: 'Health & Medical',
    icon: '🏥',
    color: '#ef4444',
    bgColor: 'rgba(239,68,68,0.15)',
  },
  education: {
    label: 'Education',
    icon: '📚',
    color: '#6366f1',
    bgColor: 'rgba(99,102,241,0.15)',
  },
  travel: {
    label: 'Travel',
    icon: '✈️',
    color: '#14b8a6',
    bgColor: 'rgba(20,184,166,0.15)',
  },
  groceries: {
    label: 'Groceries',
    icon: '🛒',
    color: '#22c55e',
    bgColor: 'rgba(34,197,94,0.15)',
  },
  subscriptions: {
    label: 'Subscriptions',
    icon: '📱',
    color: '#8b5cf6',
    bgColor: 'rgba(139,92,246,0.15)',
  },
  personal_care: {
    label: 'Personal Care',
    icon: '💆',
    color: '#f472b6',
    bgColor: 'rgba(244,114,182,0.15)',
  },
  gifts_donations: {
    label: 'Gifts & Donations',
    icon: '🎁',
    color: '#fb923c',
    bgColor: 'rgba(251,146,60,0.15)',
  },
  investments: {
    label: 'Investments',
    icon: '📈',
    color: '#34d399',
    bgColor: 'rgba(52,211,153,0.15)',
  },
  rent_housing: {
    label: 'Rent & Housing',
    icon: '🏠',
    color: '#60a5fa',
    bgColor: 'rgba(96,165,250,0.15)',
  },
  other: {
    label: 'Other',
    icon: '📌',
    color: '#94a3b8',
    bgColor: 'rgba(148,163,184,0.15)',
  },
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORIES).map(([value, meta]) => ({
  value: value as ExpenseCategory,
  label: `${meta.icon} ${meta.label}`,
}));
