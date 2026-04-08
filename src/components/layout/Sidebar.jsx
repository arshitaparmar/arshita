import React from 'react';
import { Users, Receipt, PieChart, Zap } from 'lucide-react';

const ICONS = {
  groups: Users,
  expenses: Receipt,
  insight: PieChart,
  settle: Zap,
};

export default function Sidebar({ active, onNav, sections }) {
  return (
    <aside className="w-full shrink-0 lg:w-[290px]">
      <div className="relative flex h-full flex-col gap-5 overflow-hidden rounded-[32px] border border-white/20 bg-[linear-gradient(180deg,rgba(25,58,73,0.72),rgba(30,68,84,0.56))] px-5 py-5 text-white shadow-[0_28px_80px_rgba(15,35,45,0.26)] backdrop-blur-[26px] md:px-6 md:py-6">
        <div aria-hidden="true" className="absolute -left-12 top-16 h-32 w-32 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -right-10 bottom-20 h-36 w-36 rounded-full bg-cyan-200/10 blur-3xl" />
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-white/16 text-lg font-semibold text-white shadow-[0_16px_30px_rgba(14,28,36,0.22)]">
            H
          </div>
          <div>
            <div className="font-display text-[28px] font-semibold leading-none text-white">Hisaab</div>
            <div className="mt-1 text-xs uppercase tracking-[0.24em] text-white/65">Shared money</div>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-white/8 p-4">
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">Dashboard</p>
        </div>

        <nav className="flex flex-col gap-2">
          {sections.map(({ id, label, tag }) => {
            const Icon = ICONS[id];
            const isActive = active === id;

            return (
              <button
                key={id}
                onClick={() => onNav(id)}
                className={`group flex min-w-fit items-center gap-3 rounded-[22px] border px-4 py-3 text-left transition-all duration-300 ease-out lg:w-full ${
                  isActive
                    ? 'border-white/28 bg-white/92 text-[#20313f] shadow-[0_18px_30px_rgba(12,24,31,0.2)]'
                    : 'border-transparent bg-white/8 text-white/80 hover:border-white/14 hover:bg-white/14 hover:text-white'
                }`}
              >
                <span className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-colors ${
                  isActive ? 'bg-[#dff4f3] text-[#2f6a69]' : 'bg-white/12 text-white/80 group-hover:bg-white/18'
                }`}>
                  <Icon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="mt-0.5 block text-xs text-inherit/75">{tag}</span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
