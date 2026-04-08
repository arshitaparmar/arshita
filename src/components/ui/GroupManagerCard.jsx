import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Trash2 } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import Modal from './Modal';

const MotionDiv = motion.div;

export default function GroupManagerCard() {
  const { users, addUser, removeUser, perPersonSpend } = useExpense();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');

  const handleAdd = e => {
    e.preventDefault();
    const value = name.trim();
    if (!value) return;
    addUser(value);
    setName('');
  };

  const total = users.reduce((sum, u) => sum + (perPersonSpend[u.id] || 0), 0);
  const topUser = [...users].sort((a, b) => (perPersonSpend[b.id] || 0) - (perPersonSpend[a.id] || 0))[0];

  return (
    <>
      <div
        className="modern-card relative h-full overflow-hidden border border-[#d8e5e8] bg-gradient-to-b from-white to-[#f5fafb] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_48px_rgba(40,79,97,0.09)]"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#dff0ef] to-transparent" />
        <div className="relative flex h-full flex-col">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4f0ef] text-[#2f6a69] shadow-[0_10px_24px_rgba(47,106,105,0.12)]">
                <Users size={20} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Groups</h3>
                <p className="text-sm text-slate-600">{users.length} people</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-xl border border-[#d8e5e8] bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Manage
            </button>
          </div>

          <form
            onSubmit={handleAdd}
            className="mb-4 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <UserPlus size={18} className="field-icon" />
              <input
                type="text"
                className="modern-input input-with-icon"
                placeholder="Add a person"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <button type="submit" disabled={!name.trim()} className="modern-btn !h-12 !w-auto px-4">
              Add
            </button>
          </form>

          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="dash-chip rounded-2xl p-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">People</div>
              <div className="mt-1 text-xl font-semibold text-slate-900">{users.length}</div>
            </div>
            <div className="dash-chip rounded-2xl p-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Total</div>
              <div className="mt-1 text-xl font-semibold text-slate-900">₹{total.toLocaleString()}</div>
            </div>
          </div>

          <div className="mb-4 rounded-2xl border border-[#d8e5e8] bg-white/72 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">Top payer</span>
              <span className="text-slate-600">{topUser ? topUser.name : 'No one yet'}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e5eef0]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#6fb1ab] to-[#5b8fa8]" style={{ width: topUser ? '72%' : '0%' }} />
            </div>
          </div>

          <div className="scrollable min-h-0 flex-1 pr-1">
            {users.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d8e5e8] bg-white/55 px-4 py-7 text-center text-sm text-slate-500">
                No people yet.
              </div>
            ) : (
              <div className="space-y-2">
                {users.map(u => (
                  <div key={u.id} className="flex items-center gap-3 rounded-2xl border border-[#d8e5e8] bg-white/90 px-3 py-3 shadow-[0_8px_24px_rgba(40,79,97,0.04)]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm" style={{ background: u.color }}>
                      {u.name[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="truncate font-medium text-slate-900">{u.name}</span>
                        <span className="text-sm font-semibold text-[#2f6a69]">₹{(perPersonSpend[u.id] || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Group Members">
        <div className="scrollable flex max-h-[320px] flex-col gap-2">
          <AnimatePresence>
            {users.map(u => (
              <MotionDiv
                key={u.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, height: 0 }}
                className="flex items-center justify-between rounded-2xl border border-[#d8e5e8] bg-white p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white shadow-sm" style={{ background: u.color }}>
                    {u.name[0]}
                  </div>
                  <div>
                    <span className="block font-medium text-slate-900">{u.name}</span>
                  </div>
                </div>
                <button onClick={() => removeUser(u.id)} className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500">
                  <Trash2 size={18} />
                </button>
              </MotionDiv>
            ))}
          </AnimatePresence>
        </div>
      </Modal>
    </>
  );
}
