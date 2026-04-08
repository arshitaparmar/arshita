import React from 'react';
import { PieChart } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';

export default function InsightsDashboard() {
  const { categoryBreakdown, totalSpent } = useExpense();
  const cats = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1]);
  const top = cats[0];
  const average = cats.length ? totalSpent / cats.length : 0;

  return (
    <div className="modern-card relative h-full overflow-hidden bg-white p-6 shadow-[0_18px_42px_rgba(40,79,97,0.06)]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#dff0ef] to-transparent" />
      <div className="relative flex h-full flex-col">
        <div className="mb-5 flex shrink-0 items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4f0ef] text-[#2f6a69] shadow-sm">
              <PieChart size={22} />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Insight</h3>
              <p className="text-sm text-slate-600">₹{totalSpent.toLocaleString()} across {cats.length || 0} types</p>
            </div>
          </div>

          {top && (
            <div className="hidden rounded-2xl bg-slate-50 px-3 py-2 text-right ring-1 ring-slate-200 md:block">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Top type</div>
              <div className="truncate text-sm font-semibold text-slate-900">{top[0]}</div>
            </div>
          )}
        </div>

        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="dash-chip p-3">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Total</div>
            <div className="mt-1 text-xl font-semibold text-slate-900">₹{totalSpent.toLocaleString()}</div>
          </div>
          <div className="dash-chip p-3">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Average</div>
            <div className="mt-1 text-xl font-semibold text-slate-900">
              ₹{average.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>

        <div className="flex-1 scrollable pr-1">
          {cats.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-center text-slate-500">
              <PieChart size={38} className="mb-4 opacity-25" />
              <p className="text-sm font-medium text-slate-700">No data yet.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {cats.map(([cat, amt], idx) => {
                const pct = totalSpent ? (amt / totalSpent) * 100 : 0;
                const bars = ['from-[#5d8e98] to-[#8bc0c7]', 'from-[#6f95aa] to-[#a5cad7]', 'from-[#7098a1] to-[#bed8de]', 'from-[#7a8f84] to-[#bfd4cc]'];

                return (
                  <div key={cat} className="dash-chip p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-slate-700">{cat}</span>
                      <span className="text-sm font-semibold text-slate-900">₹{amt.toLocaleString()}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${bars[idx % bars.length]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                      <span>{pct.toFixed(0)}%</span>
                      <span>of total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
