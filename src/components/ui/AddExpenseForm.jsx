import React, { useMemo, useState } from 'react';
import { Check, Coins, Percent, Plus, ReceiptText, UserCircle2, Users } from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import Modal from './Modal';
import {
  buildExpenseShares,
  createSplitDraft,
  getSplitTypeLabel,
  roundCurrency,
  syncSplitDraft,
} from '../../utils/splitHelpers';

const SPLIT_OPTIONS = [
  { id: 'equal', label: 'Equal', icon: Users },
  { id: 'amount', label: 'By amount', icon: Coins },
  { id: 'percentage', label: 'By %', icon: Percent },
];

export default function AddExpenseForm() {
  const { users, addExpense } = useExpense();
  const [open, setOpen] = useState(false);
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState('');
  const [participants, setParticipants] = useState([]);
  const [splitType, setSplitType] = useState('equal');
  const [splitValues, setSplitValues] = useState({});

  const activePayerId = users.some(user => user.id === payerId) ? payerId : users[0]?.id || '';
  const activeParticipants = useMemo(
    () => participants.filter(id => users.some(user => user.id === id)),
    [participants, users]
  );
  const selectedUsers = useMemo(
    () => users.filter(user => activeParticipants.includes(user.id)),
    [activeParticipants, users]
  );
  const numericAmount = Number.parseFloat(amount);
  const hasValidAmount = Number.isFinite(numericAmount) && numericAmount > 0;
  const equalShares = useMemo(
    () => buildExpenseShares({ amount: numericAmount, splitType: 'equal', participants: activeParticipants }) || {},
    [activeParticipants, numericAmount]
  );
  const finalShares = useMemo(
    () => buildExpenseShares({ amount: numericAmount, splitType, participants: activeParticipants, splitValues }),
    [activeParticipants, numericAmount, splitType, splitValues]
  );

  const splitCount = activeParticipants.length;
  const previewRows = useMemo(() => selectedUsers.map(user => {
    if (splitType === 'equal') {
      const shareAmount = equalShares[user.id] || 0;
      return {
        ...user,
        amount: shareAmount,
        percent: splitCount > 0 ? roundCurrency(100 / splitCount) : 0,
      };
    }

    if (splitType === 'amount') {
      const shareAmount = roundCurrency(Number.parseFloat(splitValues[user.id]) || 0);
      return {
        ...user,
        amount: shareAmount,
        percent: hasValidAmount ? roundCurrency((shareAmount / numericAmount) * 100) : 0,
      };
    }

    const percent = roundCurrency(Number.parseFloat(splitValues[user.id]) || 0);
    return {
      ...user,
      amount: hasValidAmount ? roundCurrency(numericAmount * (percent / 100)) : 0,
      percent,
    };
  }), [equalShares, hasValidAmount, numericAmount, selectedUsers, splitCount, splitType, splitValues]);
  const splitValue = splitType === 'equal' && splitCount > 0 ? equalShares[activeParticipants[0]] || 0 : null;
  const assignedAmount = roundCurrency(previewRows.reduce((sum, row) => sum + row.amount, 0));
  const percentageTotal = roundCurrency(previewRows.reduce((sum, row) => sum + row.percent, 0));
  const remainingAmount = hasValidAmount ? roundCurrency(numericAmount - assignedAmount) : 0;
  const isSplitValid = Boolean(finalShares);
  const previewText = splitType === 'equal'
    ? splitValue
      ? `₹${splitValue.toFixed(2)} each`
      : 'Add amount'
    : splitType === 'amount'
      ? `₹${assignedAmount.toFixed(2)} assigned`
      : `${percentageTotal.toFixed(2)}% used`;

  const openForm = () => {
    setPayerId(users[0]?.id || '');
    setParticipants(users.map(user => user.id));
    setSplitType('equal');
    setSplitValues({});
    setOpen(true);
  };

  const toggleParticipant = (id) => {
    setParticipants(prev => {
      const next = prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id];
      setSplitValues(current => syncSplitDraft(splitType, next, numericAmount, current));
      return next;
    });
  };

  const chooseSplitType = (nextType) => {
    setSplitType(nextType);
    setSplitValues(createSplitDraft(nextType, activeParticipants, numericAmount));
  };

  const updateSplitValue = (id, value) => {
    setSplitValues(prev => ({ ...prev, [id]: value }));
  };

  const fillSplitDraft = () => {
    setSplitValues(createSplitDraft(splitType, activeParticipants, numericAmount));
  };

  const selectAllPeople = () => {
    const allIds = users.map(user => user.id);
    setParticipants(allIds);
    setSplitValues(current => syncSplitDraft(splitType, allIds, numericAmount, current));
  };

  const submit = e => {
    e.preventDefault();

    if (desc.trim() && hasValidAmount && activePayerId && activeParticipants.length > 0 && finalShares) {
      addExpense({
        description: desc.trim(),
        amount: numericAmount,
        payerId: activePayerId,
        splitType,
        participants: activeParticipants,
        splitValues,
        shares: finalShares,
      });
      setOpen(false);
      setDesc('');
      setAmount('');
      setPayerId('');
      setParticipants([]);
      setSplitType('equal');
      setSplitValues({});
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openForm}
        disabled={users.length === 0}
        className="modern-btn flex h-12 items-center justify-center gap-2 whitespace-nowrap"
      >
        <Plus size={18} /> Add Expense
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Add Expense" maxWidth="920px">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
            <div className="flex flex-col gap-5">
              <div className="rounded-[28px] border border-[#d8e5e8] bg-white/82 p-5 shadow-[0_14px_32px_rgba(40,79,97,0.05)]">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-900">Bill details</h3>
                  <p className="mt-1 text-sm text-slate-500">Add the bill, amount, and the person who paid.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
                    <div className="relative">
                      <ReceiptText size={18} className="field-icon" />
                      <input type="text" className="modern-input input-with-icon" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Dinner, rent, tickets..." autoFocus />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Amount</label>
                    <div className="relative">
                      <Coins size={18} className="field-icon" />
                      <input type="number" step="0.01" className="modern-input input-with-icon" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Paid by</label>
                    <div className="relative">
                      <UserCircle2 size={18} className="field-icon" />
                      <select className="modern-input input-with-icon" value={activePayerId} onChange={e => setPayerId(e.target.value)}>
                        {!activePayerId && <option value="" disabled>Select</option>}
                        {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-[#d8e5e8] bg-white/82 p-5 shadow-[0_14px_32px_rgba(40,79,97,0.05)]">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-900">Split style</h3>
                  <p className="mt-1 text-sm text-slate-500">Choose how this expense should be shared.</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {SPLIT_OPTIONS.map(option => {
                    const Icon = option.icon;
                    const active = splitType === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => chooseSplitType(option.id)}
                        className={`rounded-2xl border px-4 py-4 text-left transition-all ${
                          active
                            ? 'border-[#7bc0bc] bg-[#eef9f8] text-slate-900 shadow-[0_12px_24px_rgba(47,106,105,0.08)]'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl ${active ? 'bg-[#dcefee] text-[#2f6a69]' : 'bg-slate-100 text-slate-500'}`}>
                          <Icon size={18} />
                        </div>
                        <div className="font-medium">{option.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="dash-chip p-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Style</div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">{getSplitTypeLabel(splitType)}</div>
                </div>
                <div className="dash-chip p-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">People</div>
                  <div className="mt-2 text-2xl font-semibold text-slate-900">{splitCount}</div>
                </div>
                <div className="dash-chip p-4">
                  <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Preview</div>
                  <div className="mt-2 text-sm font-semibold text-slate-900">{previewText}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="rounded-[28px] border border-[#d8e5e8] bg-white/82 p-5 shadow-[0_14px_32px_rgba(40,79,97,0.05)]">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">People in this split</h3>
                    <p className="mt-1 text-sm text-slate-500">Pick the people who should share this bill.</p>
                  </div>
                  <button
                    type="button"
                    onClick={selectAllPeople}
                    className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
                  >
                    Select all
                  </button>
                </div>

                <div className="grid gap-2 md:grid-cols-2">
                  {users.map(user => {
                    const isSelected = activeParticipants.includes(user.id);
                    const isPayer = activePayerId === user.id;

                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => toggleParticipant(user.id)}
                        className={`flex items-center justify-between rounded-2xl border px-3 py-3 text-left transition-all ${
                          isSelected
                            ? 'border-[#7bc0bc] bg-[#eef9f8] text-slate-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm"
                            style={{ background: user.color }}
                          >
                            {user.name[0]}
                          </span>
                          <span>
                            <span className="block font-medium">{user.name}</span>
                            {isPayer && <span className="block text-xs text-slate-500">Paid by</span>}
                          </span>
                        </span>
                        <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#2f6a69] bg-[#2f6a69] text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}>
                          <Check size={14} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {splitType !== 'equal' && (
                <div className="rounded-[28px] border border-[#d8e5e8] bg-white/82 p-5 shadow-[0_14px_32px_rgba(40,79,97,0.05)]">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Custom values</h3>
                      <p className="mt-1 text-sm text-slate-500">Set a value for each selected person.</p>
                    </div>
                    <button
                      type="button"
                      onClick={fillSplitDraft}
                      className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
                    >
                      Fill evenly
                    </button>
                  </div>

                  <div className="space-y-3">
                    {previewRows.map(row => (
                      <div key={row.id} className="grid gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:grid-cols-[minmax(0,1fr)_132px_104px] md:items-center">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm"
                            style={{ background: row.color }}
                          >
                            {row.name[0]}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-slate-900">{row.name}</div>
                            <div className="text-sm text-slate-500">{activePayerId === row.id ? 'Paid by' : 'Included'}</div>
                          </div>
                        </div>

                        <div className="relative">
                          <input
                            type="number"
                            step="0.01"
                            className={`modern-input ${splitType === 'percentage' ? 'pr-10' : 'pr-9'}`}
                            value={splitValues[row.id] ?? ''}
                            onChange={e => updateSplitValue(row.id, e.target.value)}
                            placeholder="0.00"
                          />
                          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">
                            {splitType === 'percentage' ? '%' : '₹'}
                          </span>
                        </div>

                        <div className="rounded-2xl bg-slate-50 px-3 py-3 text-right">
                          <div className="text-xs uppercase tracking-[0.16em] text-slate-400">Share</div>
                          <div className="mt-1 text-sm font-semibold text-slate-900">₹{row.amount.toFixed(2)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className={`rounded-[28px] border p-5 shadow-[0_14px_32px_rgba(40,79,97,0.05)] ${
                isSplitValid ? 'border-[#cfe4e3] bg-[linear-gradient(180deg,rgba(244,251,251,0.92),rgba(235,247,246,0.86))]' : 'border-[#ecd7c6] bg-[linear-gradient(180deg,rgba(255,249,244,0.95),rgba(252,242,232,0.9))]'
              }`}>
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Users size={16} className={isSplitValid ? 'text-[#2f6a69]' : 'text-[#b86f3d]'} />
                  Split summary
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/72 px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-slate-400">Total</div>
                    <div className="mt-1 text-base font-semibold text-slate-900">{hasValidAmount ? `₹${numericAmount.toFixed(2)}` : 'Enter amount'}</div>
                  </div>
                  <div className="rounded-2xl bg-white/72 px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-slate-400">{splitType === 'percentage' ? 'Used %' : 'Assigned'}</div>
                    <div className="mt-1 text-base font-semibold text-slate-900">{splitType === 'percentage' ? `${percentageTotal.toFixed(2)}%` : `₹${assignedAmount.toFixed(2)}`}</div>
                  </div>
                  <div className="rounded-2xl bg-white/72 px-4 py-3">
                    <div className="text-[11px] uppercase tracking-[0.16em] text-slate-400">{splitType === 'percentage' ? 'Left %' : 'Left'}</div>
                    <div className="mt-1 text-base font-semibold text-slate-900">{splitType === 'percentage' ? `${roundCurrency(100 - percentageTotal).toFixed(2)}%` : `₹${remainingAmount.toFixed(2)}`}</div>
                  </div>
                </div>

                <p className="mt-4 text-sm text-slate-600">
                  {splitType === 'equal' && splitValue
                    ? `Each selected person pays ₹${splitValue.toFixed(2)}.`
                    : splitType === 'amount'
                      ? isSplitValid
                        ? 'The custom amounts match the total bill.'
                        : 'The custom amounts must add up to the full bill.'
                      : isSplitValid
                        ? 'The percentages add up to 100%.'
                        : 'The percentages must add up to 100%.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={!desc.trim() || !hasValidAmount || !activePayerId || activeParticipants.length === 0 || !isSplitValid} className="modern-btn !w-auto min-w-[180px] px-7">
              Save Expense
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
