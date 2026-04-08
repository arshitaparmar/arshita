import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, CheckCircle, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import Modal from './Modal';

const MotionDiv = motion.div;

export default function SettlementSummaryUI() {
  const { settlements, users, markSettled } = useExpense();
  const [open, setOpen] = useState(false);
  const getUser = id => users.find(u => u.id === id);
  const total = settlements.reduce((sum, tx) => sum + tx.amount, 0);
  const lead = settlements[0];
  const leadName = lead ? getUser(lead.from)?.name || 'Someone' : 'No one';

  return (
    <>
      <div className="modern-card relative flex h-full min-h-0 flex-col overflow-hidden border border-[#d8e5e8] bg-gradient-to-b from-white to-[#f5fafb] p-5 shadow-[0_18px_42px_rgba(40,79,97,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(40,79,97,0.1)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#dff0ef] to-transparent" />
        <div className="relative flex h-full min-h-0 flex-col">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4f0ef] text-[#2f6a69] shadow-sm">
                <Zap size={21} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Settle</h3>
                <p className="text-sm text-slate-600">{settlements.length} payments left</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#d8e5e8] bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-[#bfd6d8] hover:bg-white"
            >
              Open
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="dash-chip p-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Payments</div>
              <div className="mt-1 text-xl font-semibold text-slate-900">{settlements.length}</div>
            </div>
            <div className="dash-chip p-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Total</div>
              <div className="mt-1 text-xl font-semibold text-slate-900">₹{total.toLocaleString()}</div>
            </div>
          </div>

          <div className="mb-4 rounded-2xl border border-[#d8e5e8] bg-white/80 p-3">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="font-medium text-slate-700">Next up</span>
              <span className="truncate text-slate-600">{lead ? `${leadName} pays next` : 'All done'}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e5eef0]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#6fb1ab] to-[#5b8fa8]" style={{ width: settlements.length ? '68%' : '0%' }} />
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-[#d8e5e8] bg-white/68">
            <div className="flex items-center justify-between gap-3 border-b border-[#e4edef] px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Payment settle</p>
                <p className="mt-1 text-xs text-slate-500">Scroll to see every open payment.</p>
              </div>
              <span className="rounded-full bg-[#e9f4f3] px-3 py-1 text-xs font-semibold text-[#2f6a69]">
                {settlements.length} open
              </span>
            </div>

            <div className="scrollable min-h-0 flex-1 space-y-2 px-3 py-3 pr-2">
              {settlements.length === 0 ? (
                <div className="flex h-full min-h-[180px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#d8e5e8] bg-white/60 px-4 py-8 text-center text-slate-500">
                  <CheckCircle size={28} className="mb-2 opacity-50" />
                  <p className="text-sm font-medium text-slate-700">All settled</p>
                </div>
              ) : (
                settlements.map((tx, i) => {
                  const f = getUser(tx.from);
                  const t = getUser(tx.to);

                  return (
                    <div key={i} className="rounded-2xl border border-[#d8e5e8] bg-white/90 px-3 py-3 shadow-[0_8px_24px_rgba(40,79,97,0.04)]">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-900">
                            {f?.name} <span className="font-normal text-slate-500">owes</span> {t?.name}
                          </div>
                          <div className="mt-1 text-xs text-slate-500">Use open to mark this payment done.</div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#e9f4f3] px-3 py-1 text-sm font-semibold text-[#2f6a69]">₹{tx.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Settle Up" maxWidth="860px">
        <div className="flex min-h-0 max-h-[70vh] flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="dash-chip p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Open</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">{settlements.length}</div>
            </div>
            <div className="dash-chip p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Total</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">₹{total.toLocaleString()}</div>
            </div>
            <div className="dash-chip p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Status</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">Ready</div>
            </div>
          </div>

          {settlements.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8e5e8] bg-white/60 px-4 py-10 text-center text-slate-500">
              <CheckCircle size={34} className="mx-auto mb-3 opacity-50" />
              <p className="text-base font-medium text-slate-700">You are all set.</p>
            </div>
          ) : (
            <div className="scrollable min-h-0 flex-1 pr-1">
              <div className="flex flex-col gap-3">
              {settlements.map((tx, idx) => {
                const f = getUser(tx.from), t = getUser(tx.to);
                return (
                  <MotionDiv
                    key={idx}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-[#d8e5e8] bg-white/90 p-4 shadow-[0_10px_24px_rgba(40,79,97,0.04)]"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full bg-[#e4f0ef] text-center text-sm font-semibold leading-[2.75rem] text-[#2f6a69]">
                          {f?.name?.[0] || '?'}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-slate-900">{f?.name}</div>
                          <div className="flex items-center gap-2 text-sm text-slate-500">
                            owes <ArrowRight size={14} /> {t?.name}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 md:justify-end">
                        <span className="rounded-full bg-[#e9f4f3] px-3 py-1 text-sm font-semibold text-[#2f6a69]">
                          ₹{tx.amount.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => markSettled(tx.from, tx.to)}
                          className="modern-btn !w-auto !px-4 !py-2 text-sm"
                        >
                          Mark done
                        </button>
                      </div>
                    </div>
                  </MotionDiv>
                );
              })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
