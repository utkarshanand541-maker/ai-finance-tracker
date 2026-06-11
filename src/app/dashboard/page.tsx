'use client';

import { useExpenses } from '@/hooks/useExpenses';
import { useInsights } from '@/hooks/useInsights';
import { formatCurrency, formatDate, getStartOfMonth, getEndOfMonth } from '@/lib/utils';
import { CATEGORIES } from '@/lib/categories';
import Link from 'next/link';

export default function DashboardPage() {
  const now = new Date();
  const startOfMonth = getStartOfMonth(now);
  const endOfMonth = getEndOfMonth(now);

  // Previous month
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevStart = getStartOfMonth(prevMonth);
  const prevEnd = getEndOfMonth(prevMonth);

  const { expenses: currentExpenses, loading } = useExpenses({
    startDate: startOfMonth,
    endDate: endOfMonth,
  });
  const { expenses: previousExpenses } = useExpenses({
    startDate: prevStart,
    endDate: prevEnd,
  });

  const {
    currentTotal,
    monthChange,
    topCategory,
    dailyAverage,
    transactionCount,
  } = useInsights(currentExpenses, previousExpenses);

  const recentExpenses = currentExpenses.slice(0, 5);

  if (loading) {
    return (
      <div className="loading-overlay">
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div
            className="stat-icon"
            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}
          >
            💰
          </div>
          <div className="stat-value">{formatCurrency(currentTotal)}</div>
          <div className="stat-label">Total Spent This Month</div>
          {monthChange !== 0 && (
            <div className={`stat-change ${monthChange > 0 ? 'positive' : 'negative'}`}>
              {monthChange > 0 ? '↑' : '↓'} {Math.abs(monthChange)}% vs last month
            </div>
          )}
        </div>

        <div className="glass-card stat-card">
          <div
            className="stat-icon"
            style={{ background: 'rgba(34,211,238,0.15)', color: '#22d3ee' }}
          >
            📅
          </div>
          <div className="stat-value">{formatCurrency(dailyAverage)}</div>
          <div className="stat-label">Daily Average</div>
        </div>

        <div className="glass-card stat-card">
          <div
            className="stat-icon"
            style={{
              background: topCategory
                ? CATEGORIES[topCategory.category]?.bgColor
                : 'rgba(148,163,184,0.15)',
              color: topCategory
                ? CATEGORIES[topCategory.category]?.color
                : '#94a3b8',
            }}
          >
            {topCategory ? CATEGORIES[topCategory.category]?.icon : '📌'}
          </div>
          <div className="stat-value">
            {topCategory ? topCategory.label : 'N/A'}
          </div>
          <div className="stat-label">Top Category</div>
          {topCategory && (
            <div className="stat-change" style={{ background: 'var(--surface)', color: 'var(--text-secondary)' }}>
              {topCategory.percentage.toFixed(0)}% of spending
            </div>
          )}
        </div>

        <div className="glass-card stat-card">
          <div
            className="stat-icon"
            style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}
          >
            🧾
          </div>
          <div className="stat-value">{transactionCount}</div>
          <div className="stat-label">Transactions</div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="section">
        <div className="section-header">
          <h3 className="section-title">Recent Expenses</h3>
          <Link href="/dashboard/expenses" className="btn btn-ghost btn-sm">
            View All →
          </Link>
        </div>

        <div className="glass-card">
          {recentExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <h3>No expenses yet</h3>
              <p>Start tracking your spending by adding your first expense.</p>
              <Link href="/dashboard/expenses" className="btn btn-primary">
                Add Expense
              </Link>
            </div>
          ) : (
            <div className="expense-table-wrapper">
              <table className="expense-table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentExpenses.map((expense) => {
                    const cat = CATEGORIES[expense.category];
                    return (
                      <tr key={expense.id}>
                        <td>
                          <span className="expense-description">
                            {expense.description}
                          </span>
                          {expense.ai_categorized && (
                            <span
                              className="badge badge-ai"
                              style={{ marginLeft: 8, fontSize: '0.65rem' }}
                            >
                              ✨ AI
                            </span>
                          )}
                        </td>
                        <td>
                          <span
                            className="category-badge"
                            style={{
                              background: cat?.bgColor,
                              color: cat?.color,
                            }}
                          >
                            {cat?.icon} {cat?.label}
                          </span>
                        </td>
                        <td>
                          <span className="expense-date">
                            {formatDate(expense.expense_date)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <span className="expense-amount">
                            {formatCurrency(Number(expense.amount))}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
