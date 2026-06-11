'use client';

import { useMemo } from 'react';
import type { Expense } from '@/hooks/useExpenses';
import type { ExpenseCategory } from '@/lib/categories';
import { CATEGORIES } from '@/lib/categories';
import { percentChange, formatCurrency } from '@/lib/utils';

export interface CategoryBreakdown {
  category: ExpenseCategory;
  amount: number;
  count: number;
  percentage: number;
  color: string;
  label: string;
  icon: string;
}

export interface MonthlyTotal {
  month: string;
  label: string;
  amount: number;
}

export interface AIInsight {
  icon: string;
  iconBg: string;
  title: string;
  description: string;
}

export function useInsights(
  currentExpenses: Expense[],
  previousExpenses: Expense[]
) {
  const currentTotal = useMemo(
    () => currentExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    [currentExpenses]
  );

  const previousTotal = useMemo(
    () => previousExpenses.reduce((sum, e) => sum + Number(e.amount), 0),
    [previousExpenses]
  );

  const monthChange = percentChange(currentTotal, previousTotal);

  const categoryBreakdown = useMemo((): CategoryBreakdown[] => {
    const map: Record<string, { amount: number; count: number }> = {};

    currentExpenses.forEach((e) => {
      if (!map[e.category]) map[e.category] = { amount: 0, count: 0 };
      map[e.category].amount += Number(e.amount);
      map[e.category].count += 1;
    });

    const items = Object.entries(map)
      .map(([cat, data]) => ({
        category: cat as ExpenseCategory,
        amount: data.amount,
        count: data.count,
        percentage: currentTotal > 0 ? (data.amount / currentTotal) * 100 : 0,
        color: CATEGORIES[cat as ExpenseCategory]?.color || '#94a3b8',
        label: CATEGORIES[cat as ExpenseCategory]?.label || cat,
        icon: CATEGORIES[cat as ExpenseCategory]?.icon || '📌',
      }))
      .sort((a, b) => b.amount - a.amount);

    return items;
  }, [currentExpenses, currentTotal]);

  const topCategory = categoryBreakdown[0] || null;

  const dailyAverage = useMemo(() => {
    const days = new Set(currentExpenses.map((e) => e.expense_date)).size;
    return days > 0 ? currentTotal / days : 0;
  }, [currentExpenses, currentTotal]);

  // Generate AI insights
  const aiInsights = useMemo((): AIInsight[] => {
    const insights: AIInsight[] = [];

    // Insight: Monthly spend change
    if (previousTotal > 0) {
      const change = monthChange;
      if (change > 0) {
        insights.push({
          icon: '📈',
          iconBg: 'var(--danger-bg)',
          title: `Spending up ${change}% this month`,
          description: `You've spent ${formatCurrency(currentTotal)} so far, compared to ${formatCurrency(previousTotal)} last month. Consider reviewing your top categories.`,
        });
      } else if (change < 0) {
        insights.push({
          icon: '📉',
          iconBg: 'var(--success-bg)',
          title: `Great! Spending down ${Math.abs(change)}%`,
          description: `You're spending less than last month. Keep up the good financial habits!`,
        });
      }
    }

    // Insight: Top category
    if (topCategory && topCategory.percentage > 30) {
      insights.push({
        icon: topCategory.icon,
        iconBg: CATEGORIES[topCategory.category]?.bgColor || 'var(--surface)',
        title: `${topCategory.label} dominates at ${topCategory.percentage.toFixed(0)}%`,
        description: `Your ${topCategory.label.toLowerCase()} expenses account for ${formatCurrency(topCategory.amount)} — the largest share of your budget this month.`,
      });
    }

    // Insight: Category comparison with last month
    const prevMap: Record<string, number> = {};
    previousExpenses.forEach((e) => {
      prevMap[e.category] = (prevMap[e.category] || 0) + Number(e.amount);
    });

    categoryBreakdown.forEach((cat) => {
      const prev = prevMap[cat.category] || 0;
      if (prev > 0) {
        const change = percentChange(cat.amount, prev);
        if (change > 30) {
          insights.push({
            icon: '⚠️',
            iconBg: 'var(--warning-bg)',
            title: `${cat.label} up ${change}% vs last month`,
            description: `${cat.label} spending jumped from ${formatCurrency(prev)} to ${formatCurrency(cat.amount)}. You might want to set a budget cap.`,
          });
        }
      }
    });

    // Insight: High transaction count category
    const highFreq = categoryBreakdown.find((c) => c.count >= 10);
    if (highFreq) {
      insights.push({
        icon: '🔄',
        iconBg: 'var(--accent-glow)',
        title: `${highFreq.count} transactions in ${highFreq.label}`,
        description: `Frequent small purchases can add up. Consider batching or reducing ${highFreq.label.toLowerCase()} transactions.`,
      });
    }

    // Fallback insight
    if (insights.length === 0) {
      insights.push({
        icon: '💡',
        iconBg: 'var(--primary-glow)',
        title: 'Start tracking to unlock insights',
        description: 'Add more expenses and we\'ll generate personalized spending insights and recommendations for you.',
      });
    }

    return insights.slice(0, 4);
  }, [currentTotal, previousTotal, monthChange, topCategory, categoryBreakdown, previousExpenses]);

  // Monthly trend (last 6 months)
  const monthlyTrend = useMemo((): MonthlyTotal[] => {
    const allExpenses = [...currentExpenses, ...previousExpenses];
    const monthMap: Record<string, number> = {};

    allExpenses.forEach((e) => {
      const d = new Date(e.expense_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthMap[key] = (monthMap[key] || 0) + Number(e.amount);
    });

    const months: MonthlyTotal[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push({
        month: key,
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        amount: monthMap[key] || 0,
      });
    }

    return months;
  }, [currentExpenses, previousExpenses]);

  return {
    currentTotal,
    previousTotal,
    monthChange,
    categoryBreakdown,
    topCategory,
    dailyAverage,
    transactionCount: currentExpenses.length,
    aiInsights,
    monthlyTrend,
  };
}
