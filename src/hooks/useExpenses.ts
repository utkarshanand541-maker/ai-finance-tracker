'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { ExpenseCategory } from '@/lib/categories';

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  description: string;
  category: ExpenseCategory;
  ai_categorized: boolean;
  expense_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface UseExpensesOptions {
  startDate?: string;
  endDate?: string;
  category?: ExpenseCategory;
  limit?: number;
}

export function useExpenses(options: UseExpensesOptions = {}) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);

    let query = supabase
      .from('expenses')
      .select('*')
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (options.startDate) {
      query = query.gte('expense_date', options.startDate);
    }
    if (options.endDate) {
      query = query.lte('expense_date', options.endDate);
    }
    if (options.category) {
      query = query.eq('category', options.category);
    }
    if (options.limit) {
      query = query.limit(options.limit);
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setExpenses((data as Expense[]) || []);
    }
    setLoading(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.startDate, options.endDate, options.category, options.limit]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = async (expense: {
    amount: number;
    description: string;
    category: ExpenseCategory;
    ai_categorized: boolean;
    expense_date: string;
    notes?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('expenses')
      .insert({
        ...expense,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    setExpenses((prev) => [data as Expense, ...prev]);
    return data as Expense;
  };

  const deleteExpense = async (id: string) => {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id);

    if (error) throw error;

    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return {
    expenses,
    loading,
    error,
    addExpense,
    deleteExpense,
    refetch: fetchExpenses,
    totalSpent,
  };
}
