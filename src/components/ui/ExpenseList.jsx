import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Receipt, Trash2 } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import { getSplitTypeLabel } from '../../utils/splitHelpers';

const MotionDiv = motion.div;
const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function ExpenseList() {
  const { expenses, users, removeExpense } = useExpense();
  const [search, setSearch] = useState('');
  const filtered = expenses.filter(e => e.description.toLowerCase().includes(search.toLowerCase()));
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const recent = expenses[0];
  const visibleTotal = filtered.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="modern-card relative h-full overflow-hidden border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(248,250,252,0.96))] p-6 shadow-[0_18px_42px_rgba(15,23,42,0.05)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[linear-gradient(180deg,rgba(191,219,254,0.22),transparent)]" />
      <div className="relative flex h-full flex-col">
        <div className="mb-5 flex shrink-0 items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-[0_14px_26px_rgba(15,23,42,0.18)]">
              <Receipt size={22} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Expenses</h2>
              <p className="text-sm text-slate-500">{expenses.length} items</p>
            </div>
          </div>
          {expenses.length > 0 && (
            <div className="hidden rounded-2xl border border-slate-200 bg-white px-3 py-2 text-right shadow-sm md:block">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Shown</div>
              <div className="text-sm font-semibold text-slate-900">₹{visibleTotal.toLocaleString()}</div>
            </div>
          )}
        </div>

        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Search size={18} />
          </div>
          <div className="flex-1">
            <input
              type="text"
              className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              placeholder="Search bills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="dash-chip rounded-2xl px-4 py-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Spent</div>
            <div className="mt-1 text-xl font-semibold text-slate-900">₹{total.toLocaleString()}</div>
          </div>
          <div className="dash-chip rounded-2xl px-4 py-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Latest</div>
            <div className="mt-1 truncate text-sm font-semibold text-slate-900">{recent?.description || 'No bills yet'}</div>
            {recent && <div className="mt-1 text-sm text-slate-500">{fmt.format(new Date(recent.date))}</div>}
          </div>
        </div>

        <div className="flex-1 scrollable pr-2">
          {filtered.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white/60 text-center text-slate-500">
              <Receipt size={38} className="mb-4 opacity-25" />
              <p className="text-sm font-medium text-slate-700">No bills found.</p>
            </div>
          ) : (
            <div className="grid gap-3">
              <AnimatePresence>
                {filtered.map(exp => {
                  const payer = users.find(u => u.id === exp.payerId);
                  const initials = payer?.name?.[0] || '?';
                  const splitNames = (exp.participants || [])
                    .map(id => users.find(user => user.id === id)?.name)
                    .filter(Boolean);
                  const splitLabel = getSplitTypeLabel(exp.splitType);

                  return (
                    <MotionDiv
                      key={exp.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, height: 0 }}
                      className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(15,23,42,0.08)]"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm" style={{ background: payer?.color || '#94a3b8' }}>
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">{exp.description}</div>
                          <div className="mt-1 text-sm text-slate-500">
                            Paid by {payer?.name || 'Unknown'} · {splitLabel} · {fmt.format(new Date(exp.date))}
                          </div>
                          {splitNames.length > 0 && (
                            <div className="mt-1 truncate text-xs text-slate-400">
                              {splitNames.length} people: {splitNames.join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="ml-4 flex shrink-0 items-center gap-3">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800">
                          ₹{exp.amount.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeExpense(exp.id)}
                          className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500"
                          aria-label={`Delete ${exp.description}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </MotionDiv>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
