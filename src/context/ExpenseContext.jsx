/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useMemo } from 'react';
import { calculateSettlements } from '../utils/calculateSettlements';
import { categorizeExpense } from '../utils/SmartCategorizer';
import { buildExpenseShares, normalizeParticipants } from '../utils/splitHelpers';

const ExpenseContext = createContext();

const USER_COLORS = ['#6b7f6b','#b8963e','#c4796b','#5a5a5a','#8fa68f','#d4b76a','#d99a8e','#7a8a7a'];

const SEED_USERS = [
  { id: '1', name: 'Alex',  color: '#6b7f6b' },
  { id: '2', name: 'Mia',   color: '#b8963e' },
  { id: '3', name: 'Nice',  color: '#c4796b' },
  { id: '4', name: 'Sam',   color: '#5a5a5a' },
];

const SEED_EXPENSES = [
  { id: '101', description: 'Dinner at The Coast',  amount: 4200, payerId: '1', splitType: 'equal', participants: ['1','2','3','4'], date: '2026-04-06' },
  { id: '102', description: 'Airbnb Booking',       amount: 12800, payerId: '2', splitType: 'equal', participants: ['1','2','3','4'], date: '2026-04-05' },
  { id: '103', description: 'Uber to Airport',      amount: 950,  payerId: '3', splitType: 'equal', participants: ['1','2','3'],     date: '2026-04-04' },
  { id: '104', description: 'Groceries',            amount: 2100, payerId: '1', splitType: 'equal', participants: ['1','2','3','4'], date: '2026-04-04' },
  { id: '105', description: 'Movie Tickets',        amount: 1600, payerId: '4', splitType: 'equal', participants: ['1','2','4'],     date: '2026-04-03' },
  { id: '106', description: 'Coffee Run',           amount: 680,  payerId: '2', splitType: 'equal', participants: ['1','2','3','4'], date: '2026-04-03' },
];

export function ExpenseProvider({ children }) {
  const [users, setUsers]       = useState(SEED_USERS);
  const [expenses, setExpenses] = useState(SEED_EXPENSES);

  const addUser = (name) => {
    const color = USER_COLORS[users.length % USER_COLORS.length];
    setUsers(prev => [...prev, { id: Date.now().toString(), name: name.trim(), color }]);
  };

  const removeUser = (id) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    setExpenses(prev => prev.filter(e => e.payerId !== id));
  };

  const addExpense = (expense) => {
    const participants = normalizeParticipants(expense.participants);
    const amount = Number.parseFloat(expense.amount);
    const splitType = expense.splitType || 'equal';
    const shares = buildExpenseShares({
      amount,
      splitType,
      participants,
      splitValues: expense.splitValues,
    });

    if (!expense.description?.trim() || !expense.payerId || !Number.isFinite(amount) || amount <= 0 || participants.length === 0 || !shares) {
      return;
    }

    setExpenses(prev => [
      {
        ...expense,
        description: expense.description.trim(),
        amount,
        participants,
        splitType,
        splitValues: expense.splitValues || {},
        shares,
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
      },
      ...prev,
    ]);
  };

  const removeExpense = (id) => setExpenses(prev => prev.filter(e => e.id !== id));

  const markSettled = (fromId, toId) => {
    setExpenses(prev => {
      const idx = [...prev].reverse().findIndex(
        e => {
          const participants = e.participants || [];
          return (
            (e.payerId === toId && participants.includes(fromId)) ||
            (e.payerId === fromId && participants.includes(toId)) ||
            (participants.includes(fromId) && participants.includes(toId))
          );
        }
      );
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== realIdx);
    });
  };

  const totalSpent = useMemo(() => expenses.reduce((a, e) => a + e.amount, 0), [expenses]);

  const perPersonSpend = useMemo(() => {
    const map = {};
    users.forEach(u => { map[u.id] = 0; });
    expenses.forEach(exp => { if (map[exp.payerId] !== undefined) map[exp.payerId] += exp.amount; });
    return map;
  }, [users, expenses]);

  const categoryBreakdown = useMemo(() => {
    const totals = {};
    expenses.forEach(exp => {
      const cat = categorizeExpense(exp.description);
      totals[cat] = (totals[cat] || 0) + exp.amount;
    });
    return totals;
  }, [expenses]);

  const settlements = useMemo(() => calculateSettlements(users, expenses), [users, expenses]);

  return (
    <ExpenseContext.Provider value={{
      users, expenses,
      addUser, removeUser,
      addExpense, removeExpense,
      markSettled,
      settlements, totalSpent,
      perPersonSpend, categoryBreakdown,
    }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpense() {
  return useContext(ExpenseContext);
}
