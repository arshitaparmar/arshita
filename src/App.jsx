import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Coins, CreditCard, Users } from 'lucide-react';
import { ExpenseProvider, useExpense } from './context/ExpenseContext';
import Sidebar from './components/layout/Sidebar';
import AntigravityWrapper from './components/layout/AntigravityWrapper';
import DynamicMeshBackground from './components/layout/DynamicMeshBackground';
import MouseGlowTracker from './components/layout/MouseGlowTracker';
import GroupManagerCard from './components/ui/GroupManagerCard';
import AddExpenseForm from './components/ui/AddExpenseForm';
import ExpenseList from './components/ui/ExpenseList';
import SettlementSummaryUI from './components/ui/SettlementSummaryUI';
import InsightsDashboard from './components/dashboard/InsightsDashboard';

const SECTIONS = [
  { id: 'expenses', label: 'Expenses', tag: 'Bills', title: 'Expenses' },
  { id: 'groups', label: 'Groups', tag: 'People', title: 'Groups' },
  { id: 'insight', label: 'Insight', tag: 'Breakdown', title: 'Insight' },
  { id: 'settle', label: 'Settle', tag: 'Payments', title: 'Settle' },
];

const MotionHeader = motion.header;
const MotionDiv = motion.div;

export default function App() {
  return <ExpenseProvider><AppShell /></ExpenseProvider>;
}

function AppShell() {
  const { users, expenses, totalSpent, settlements, categoryBreakdown } = useExpense();
  const [nav, setNav] = useState('expenses');
  const [panelVersion, setPanelVersion] = useState(0);

  const sectionMap = useMemo(
    () => Object.fromEntries(SECTIONS.map(section => [section.id, section])),
    []
  );

  const activeSection = sectionMap[nav];
  const stats = [
    { label: 'Spent', value: `₹${totalSpent.toLocaleString()}`, note: `${expenses.length} bills`, icon: Coins },
    { label: 'People', value: `${users.length}`, note: users.length === 1 ? '1 person' : `${users.length} people`, icon: Users },
    { label: 'To pay', value: `${settlements.length}`, note: settlements.length ? 'open payments' : 'all clear', icon: CreditCard },
    { label: 'Types', value: `${Object.keys(categoryBreakdown).length}`, note: 'spend groups', icon: CheckCircle2 },
  ];

  const quickLinks = SECTIONS.filter(section => section.id !== nav).slice(0, 3);
  const sectionPanel = {
    groups: <GroupManagerCard />,
    expenses: <ExpenseList />,
    insight: <InsightsDashboard />,
    settle: <SettlementSummaryUI />,
  };

  return (
    <div className="app-scene relative h-screen overflow-hidden text-slate-900">
      <DynamicMeshBackground />
      <MouseGlowTracker />
      <div aria-hidden="true" className="ambient-orb ambient-orb-a" />
      <div aria-hidden="true" className="ambient-orb ambient-orb-b" />
      <div aria-hidden="true" className="ambient-orb ambient-orb-c" />

      <div className="relative mx-auto flex h-full max-w-[1600px] flex-col gap-4 overflow-hidden px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <Sidebar active={nav} onNav={setNav} sections={SECTIONS} />

        <main className="grid min-h-0 flex-1 gap-4 overflow-hidden xl:grid-cols-[minmax(0,1.55fr)_360px]">
          <div className="grid min-h-0 gap-4 overflow-hidden xl:grid-rows-[auto_minmax(0,1fr)]">
            <MotionHeader
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="section-frame shrink-0 px-5 py-5 md:px-7 md:py-6"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="section-kicker">Hisaab</p>
                  <h1 className="font-display mt-2 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl xl:text-[3.15rem]">
                    Dashboard
                  </h1>
                </div>

                <div className="w-full max-w-[240px] shrink-0 lg:mt-3 lg:self-start">
                  <AddExpenseForm />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
                {stats.map((stat) => {
                  const StatIcon = stat.icon;

                  return (
                    <div key={stat.label} className="dash-chip flex items-start justify-between gap-3 px-4 py-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{stat.label}</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
                        <p className="mt-1 text-sm text-slate-500">{stat.note}</p>
                      </div>
                      <span className="icon-chip">
                        <StatIcon size={18} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </MotionHeader>

            <section className="section-frame flex min-h-0 flex-1 flex-col overflow-hidden px-5 py-5 md:px-6 md:py-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="section-kicker">{activeSection.tag}</p>
                  <h2 className="mt-1 text-2xl font-semibold text-slate-900">{activeSection.label}</h2>
                </div>
              </div>

              <div className="min-h-0 flex-1">
                <AnimatePresence mode="wait">
                  <MotionDiv
                    key={`${nav}-${panelVersion}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full min-h-0"
                  >
                    <AntigravityWrapper className="h-full min-h-0" delay={0.12}>
                      {sectionPanel[nav]}
                    </AntigravityWrapper>
                  </MotionDiv>
                </AnimatePresence>
              </div>
            </section>
          </div>

          <aside className="grid min-h-0 gap-4 overflow-hidden xl:grid-rows-[auto_auto_minmax(0,1fr)]">
            <section className="section-frame shrink-0 px-5 py-5">
              <p className="section-kicker">Current</p>
              <div className="mt-3">
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">{activeSection.label}</h3>
                </div>
              </div>
            </section>

            <section className="section-frame shrink-0 px-5 py-5">
              <p className="section-kicker">Sections</p>
              <div className="mt-4 grid gap-3">
                {quickLinks.map(section => (
                  <button
                    key={section.id}
                    onClick={() => setNav(section.id)}
                    className="quick-link rounded-[22px] px-4 py-4 text-left transition-all duration-300"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{section.label}</p>
                      </div>
                      <ArrowUpRight size={16} className="shrink-0 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="section-frame flex min-h-0 flex-col overflow-hidden px-5 py-5">
              <p className="section-kicker">Overview</p>
              <div className="scrollable mt-4 grid min-h-0 flex-1 gap-3 pr-1">
                <div className="dash-chip flex items-center justify-between gap-3 px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Section</p>
                    <p className="mt-1 text-sm text-slate-500">{activeSection.label}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPanelVersion(v => v + 1)}
                    className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-200"
                  >
                    Open
                  </button>
                </div>
                <div className="dash-chip flex items-center justify-between gap-3 px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Expenses</p>
                    <p className="mt-1 text-sm text-slate-500">{expenses.length} items</p>
                  </div>
                  <span className="text-lg font-semibold text-slate-900">₹{totalSpent.toLocaleString()}</span>
                </div>
                <div className="dash-chip flex items-center justify-between gap-3 px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Status</p>
                    <p className="mt-1 text-sm text-slate-500">{settlements.length ? 'Some payments left' : 'All done'}</p>
                  </div>
                  <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">{settlements.length ? `${settlements.length} left` : 'Done'}</span>
                </div>
              </div>
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}
