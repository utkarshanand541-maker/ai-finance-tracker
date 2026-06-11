'use client';

import { useState } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { formatCurrency, formatDate, getStartOfMonth, getEndOfMonth } from '@/lib/utils';
import { CATEGORIES, CATEGORY_OPTIONS } from '@/lib/categories';
import type { ExpenseCategory } from '@/lib/categories';

export default function ExpensesPage() {
  const startOfMonth = getStartOfMonth();
  const endOfMonth = getEndOfMonth();

  const { expenses, loading, addExpense, deleteExpense } = useExpenses({
    startDate: startOfMonth,
    endDate: endOfMonth,
  });

  // Form state
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('other');
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [aiCategorized, setAiCategorized] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Filter state
  const [filterCategory, setFilterCategory] = useState<ExpenseCategory | ''>('');

  const filteredExpenses = filterCategory
    ? expenses.filter((e) => e.category === filterCategory)
    : expenses;

  // AI Categorization
  const handleAICategorize = async () => {
    if (!description.trim()) return;
    setAiLoading(true);

    // Client-side heuristic categorization
    const desc = description.toLowerCase();
    const amtNum = parseFloat(amount) || 0;

    const rules: { keywords: string[]; category: ExpenseCategory }[] = [
      { keywords: ['uber', 'ola', 'taxi', 'cab', 'metro', 'bus', 'train', 'fuel', 'petrol', 'diesel', 'parking', 'toll'], category: 'transportation' },
      { keywords: ['restaurant', 'cafe', 'coffee', 'lunch', 'dinner', 'breakfast', 'biryani', 'pizza', 'burger', 'zomato', 'swiggy', 'food', 'eat', 'meal', 'snack', 'chai', 'tea'], category: 'food_dining' },
      { keywords: ['grocery', 'groceries', 'vegetables', 'fruits', 'milk', 'bread', 'rice', 'dal', 'bigbasket', 'blinkit', 'zepto', 'supermarket', 'kirana'], category: 'groceries' },
      { keywords: ['amazon', 'flipkart', 'myntra', 'shopping', 'clothes', 'shoes', 'electronics', 'phone', 'laptop'], category: 'shopping' },
      { keywords: ['netflix', 'spotify', 'hotstar', 'prime', 'subscription', 'youtube', 'icloud', 'plan', 'recharge'], category: 'subscriptions' },
      { keywords: ['electricity', 'water', 'gas', 'internet', 'wifi', 'phone bill', 'broadband', 'dth', 'utility', 'bill'], category: 'bills_utilities' },
      { keywords: ['rent', 'house', 'apartment', 'maintenance', 'housing', 'society'], category: 'rent_housing' },
      { keywords: ['movie', 'cinema', 'concert', 'game', 'entertainment', 'party', 'outing', 'fun', 'pub', 'bar'], category: 'entertainment' },
      { keywords: ['doctor', 'hospital', 'medicine', 'pharmacy', 'medical', 'health', 'lab', 'test', 'clinic', 'dental'], category: 'health_medical' },
      { keywords: ['course', 'book', 'tuition', 'school', 'college', 'education', 'class', 'udemy', 'coursera', 'exam'], category: 'education' },
      { keywords: ['flight', 'hotel', 'travel', 'trip', 'vacation', 'booking', 'airbnb', 'resort', 'tour'], category: 'travel' },
      { keywords: ['salon', 'haircut', 'spa', 'grooming', 'skincare', 'personal care', 'gym', 'fitness'], category: 'personal_care' },
      { keywords: ['gift', 'donation', 'charity', 'present', 'wedding', 'birthday'], category: 'gifts_donations' },
      { keywords: ['invest', 'mutual fund', 'stock', 'sip', 'fd', 'fixed deposit', 'ppf', 'nps', 'crypto', 'gold'], category: 'investments' },
    ];

    // Simulate slight delay for UX
    await new Promise((resolve) => setTimeout(resolve, 600));

    let matched: ExpenseCategory = 'other';
    for (const rule of rules) {
      if (rule.keywords.some((kw) => desc.includes(kw))) {
        matched = rule.category;
        break;
      }
    }

    // Additional heuristic: large amounts likely rent/housing
    if (matched === 'other' && amtNum > 10000) {
      matched = 'rent_housing';
    }

    setCategory(matched);
    setAiCategorized(true);
    setAiLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setFormLoading(true);

    try {
      await addExpense({
        amount: parseFloat(amount),
        description: description.trim(),
        category,
        ai_categorized: aiCategorized,
        expense_date: expenseDate,
        notes: notes.trim() || undefined,
      });

      setFormSuccess('Expense added successfully!');
      setDescription('');
      setAmount('');
      setCategory('other');
      setExpenseDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setAiCategorized(false);

      setTimeout(() => setFormSuccess(''), 3000);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to add expense');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Add Expense Form */}
      <div className="section">
        <div className="section-header">
          <h3 className="section-title">Add New Expense</h3>
        </div>

        <div className="glass-card expense-form-card">
          {formError && <div className="auth-error" style={{ marginBottom: 16 }}>{formError}</div>}
          {formSuccess && <div className="auth-success" style={{ marginBottom: 16 }}>{formSuccess}</div>}

          <form className="expense-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="expense-description">
                Description
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="expense-description"
                  className="form-input"
                  type="text"
                  placeholder="e.g. Uber ride to airport, Grocery shopping..."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setAiCategorized(false);
                  }}
                  required
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAICategorize}
                  disabled={!description.trim() || aiLoading}
                  title="Auto-categorize with AI"
                  style={{ flexShrink: 0 }}
                >
                  {aiLoading ? (
                    <span className="spinner" />
                  ) : (
                    '✨ Categorize'
                  )}
                </button>
              </div>
              {aiCategorized && (
                <div className="ai-indicator" style={{ marginTop: 8, alignSelf: 'flex-start' }}>
                  ✨ AI suggested: {CATEGORIES[category]?.icon} {CATEGORIES[category]?.label}
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="expense-amount">
                  Amount
                </label>
                <div className="form-input-with-prefix">
                  <span className="form-input-prefix">₹</span>
                  <input
                    id="expense-amount"
                    className="form-input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="expense-date">
                  Date
                </label>
                <input
                  id="expense-date"
                  className="form-input"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expense-category">
                Category
              </label>
              <select
                id="expense-category"
                className="form-select"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ExpenseCategory);
                  setAiCategorized(false);
                }}
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expense-notes">
                Notes (Optional)
              </label>
              <textarea
                id="expense-notes"
                className="form-textarea"
                placeholder="Any additional details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <button
              id="expense-submit"
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={formLoading}
            >
              {formLoading ? <span className="spinner" /> : '💾 Save Expense'}
            </button>
          </form>
        </div>
      </div>

      {/* Expenses List */}
      <div className="section">
        <div className="section-header">
          <h3 className="section-title">This Month&apos;s Expenses</h3>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {filteredExpenses.length} transactions
          </span>
        </div>

        {/* Filters */}
        <div className="filters-bar">
          <button
            className={`filter-chip ${filterCategory === '' ? 'active' : ''}`}
            onClick={() => setFilterCategory('')}
          >
            All
          </button>
          {CATEGORY_OPTIONS.slice(0, 8).map((opt) => (
            <button
              key={opt.value}
              className={`filter-chip ${filterCategory === opt.value ? 'active' : ''}`}
              onClick={() =>
                setFilterCategory(filterCategory === opt.value ? '' : opt.value)
              }
            >
              {CATEGORIES[opt.value]?.icon} {CATEGORIES[opt.value]?.label}
            </button>
          ))}
        </div>

        <div className="glass-card">
          {loading ? (
            <div className="loading-overlay">
              <span className="spinner" style={{ width: 32, height: 32 }} />
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h3>No expenses found</h3>
              <p>
                {filterCategory
                  ? 'No expenses in this category. Try a different filter.'
                  : 'Add your first expense above to get started!'}
              </p>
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
                    <th style={{ width: 60 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.map((expense) => {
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
                        <td>
                          <div className="expense-actions">
                            <button
                              className="btn-icon btn-ghost"
                              onClick={() => handleDelete(expense.id)}
                              title="Delete expense"
                              style={{ color: 'var(--danger)', fontSize: '0.9rem' }}
                            >
                              🗑️
                            </button>
                          </div>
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
