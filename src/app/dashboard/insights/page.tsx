'use client';

import { useExpenses } from '@/hooks/useExpenses';
import { useInsights } from '@/hooks/useInsights';
import { formatCurrency, getStartOfMonth, getEndOfMonth } from '@/lib/utils';

export default function InsightsPage() {
  const now = new Date();
  const startOfMonth = getStartOfMonth(now);
  const endOfMonth = getEndOfMonth(now);

  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevStart = getStartOfMonth(prevMonth);
  const prevEnd = getEndOfMonth(prevMonth);

  // Fetch last 6 months for trend
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const sixMonthStart = getStartOfMonth(sixMonthsAgo);

  const { expenses: currentExpenses, loading: currentLoading } = useExpenses({
    startDate: startOfMonth,
    endDate: endOfMonth,
  });
  const { expenses: previousExpenses } = useExpenses({
    startDate: prevStart,
    endDate: prevEnd,
  });
  const { expenses: allRecentExpenses } = useExpenses({
    startDate: sixMonthStart,
    endDate: endOfMonth,
  });

  const {
    currentTotal,
    categoryBreakdown,
    aiInsights,
    monthlyTrend,
  } = useInsights(currentExpenses, previousExpenses);

  // Use allRecentExpenses for better monthly trend
  const trendFromAll = (() => {
    const monthMap: Record<string, number> = {};
    allRecentExpenses.forEach((e) => {
      const d = new Date(e.expense_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthMap[key] = (monthMap[key] || 0) + Number(e.amount);
    });

    const months: { month: string; label: string; amount: number }[] = [];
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
  })();

  const trendData = trendFromAll.length > 0 ? trendFromAll : monthlyTrend;
  const maxTrend = Math.max(...trendData.map((m) => m.amount), 1);

  // Build conic-gradient for donut chart
  const buildConicGradient = () => {
    if (categoryBreakdown.length === 0) {
      return 'conic-gradient(var(--surface) 0deg 360deg)';
    }

    let currentDeg = 0;
    const segments = categoryBreakdown.map((cat) => {
      const start = currentDeg;
      const end = currentDeg + (cat.percentage / 100) * 360;
      currentDeg = end;
      return `${cat.color} ${start}deg ${end}deg`;
    });

    return `conic-gradient(${segments.join(', ')})`;
  };

  if (currentLoading) {
    return (
      <div className="loading-overlay">
        <span className="spinner" style={{ width: 32, height: 32 }} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="section-header" style={{ marginBottom: 24 }}>
        <h3 className="section-title" style={{ fontSize: '1.3rem' }}>
          🧠 AI Insights
        </h3>
        <span className="badge badge-ai">✨ Powered by AI</span>
      </div>

      <div className="insights-grid">
        {/* Category Breakdown - Donut Chart */}
        <div className="glass-card insight-card">
          <div className="insight-card-header">
            <h4 className="insight-card-title">Spending Breakdown</h4>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              This month
            </span>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <div className="empty-state-icon">🍩</div>
              <p style={{ maxWidth: 260 }}>No spending data yet. Add expenses to see your breakdown.</p>
            </div>
          ) : (
            <div className="donut-chart-container">
              <div
                className="donut-chart"
                style={{ background: buildConicGradient() }}
              >
                <div className="donut-center">
                  <div className="donut-total">{formatCurrency(currentTotal)}</div>
                  <div className="donut-label">Total</div>
                </div>
              </div>
              <div className="donut-legend">
                {categoryBreakdown.slice(0, 6).map((cat) => (
                  <div key={cat.category} className="legend-item">
                    <div
                      className="legend-dot"
                      style={{ background: cat.color }}
                    />
                    <span className="legend-label">
                      {cat.icon} {cat.label}
                    </span>
                    <span className="legend-value">
                      {cat.percentage.toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Monthly Trend - Bar Chart */}
        <div className="glass-card insight-card">
          <div className="insight-card-header">
            <h4 className="insight-card-title">Monthly Trend</h4>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              Last 6 months
            </span>
          </div>

          <div className="bar-chart">
            {trendData.map((month) => {
              const heightPct = maxTrend > 0
                ? Math.max((month.amount / maxTrend) * 100, 2)
                : 2;
              return (
                <div key={month.month} className="bar-item">
                  <div className="bar-value">
                    {month.amount > 0 ? formatCurrency(month.amount) : '—'}
                  </div>
                  <div
                    className="bar"
                    style={{ height: `${heightPct}%` }}
                  />
                  <div className="bar-label">{month.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* AI Insight Cards */}
      <div className="section">
        <div className="section-header">
          <h3 className="section-title">Smart Recommendations</h3>
        </div>

        <div className="ai-insights-list">
          {aiInsights.map((insight, index) => (
            <div
              key={index}
              className="ai-insight-item animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="ai-insight-icon"
                style={{ background: insight.iconBg }}
              >
                {insight.icon}
              </div>
              <div className="ai-insight-content">
                <h4>{insight.title}</h4>
                <p>{insight.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Budget Progress */}
      {categoryBreakdown.length > 0 && (
        <div className="section" style={{ marginTop: 32 }}>
          <div className="section-header">
            <h3 className="section-title">Category Progress</h3>
          </div>

          <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
            <div className="budget-list">
              {categoryBreakdown.slice(0, 6).map((cat) => {
                const progressColor =
                  cat.percentage > 50
                    ? 'var(--danger)'
                    : cat.percentage > 30
                    ? 'var(--warning)'
                    : 'var(--success)';

                return (
                  <div key={cat.category} className="budget-item">
                    <div className="budget-item-header">
                      <span className="budget-item-label">
                        {cat.icon} {cat.label}
                      </span>
                      <span className="budget-item-values">
                        {formatCurrency(cat.amount)} · {cat.count} txn
                      </span>
                    </div>
                    <div className="budget-progress-bar">
                      <div
                        className="budget-progress-fill"
                        style={{
                          width: `${Math.min(cat.percentage, 100)}%`,
                          background: progressColor,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
