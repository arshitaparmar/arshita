const toCents = value => Math.round((Number(value) + Number.EPSILON) * 100);
const fromCents = cents => cents / 100;

export function roundCurrency(value) {
  return fromCents(toCents(value));
}

export function normalizeParticipants(participants = []) {
  return [...new Set(participants.filter(Boolean))];
}

export function formatSplitValue(value) {
  if (!Number.isFinite(value)) return '';
  return String(roundCurrency(value))
    .replace(/\.00$/, '')
    .replace(/(\.\d*[1-9])0+$/, '$1');
}

function adjustEntriesToTotal(entries, total) {
  const next = entries.map(item => ({ ...item, amount: roundCurrency(item.amount) }));
  let diff = toCents(total) - next.reduce((sum, item) => sum + toCents(item.amount), 0);
  let index = 0;
  let safety = next.length * 400;

  while (diff !== 0 && next.length > 0 && safety > 0) {
    const step = diff > 0 ? 1 : -1;
    const candidate = toCents(next[index].amount) + step;

    if (candidate >= 0) {
      next[index].amount = fromCents(candidate);
      diff -= step;
    }

    index = (index + 1) % next.length;
    safety -= 1;
  }

  return diff === 0 ? next : [];
}

export function buildExpenseShares({ amount, splitType = 'equal', participants = [], splitValues = {} }) {
  const total = roundCurrency(Number.parseFloat(amount));
  const ids = normalizeParticipants(participants);

  if (!Number.isFinite(total) || total <= 0 || ids.length === 0) return null;

  if (splitType === 'amount') {
    const entries = ids.map(id => ({
      id,
      amount: roundCurrency(Number.parseFloat(splitValues[id]) || 0),
    }));

    if (entries.reduce((sum, item) => sum + toCents(item.amount), 0) !== toCents(total)) {
      return null;
    }

    const adjusted = adjustEntriesToTotal(entries, total);
    return adjusted.length > 0 ? Object.fromEntries(adjusted.map(item => [item.id, item.amount])) : null;
  }

  if (splitType === 'percentage') {
    const percentageTotal = ids.reduce((sum, id) => sum + toCents(Number.parseFloat(splitValues[id]) || 0), 0);

    if (percentageTotal !== 10000) {
      return null;
    }

    const entries = ids.map(id => ({
      id,
      amount: total * ((Number.parseFloat(splitValues[id]) || 0) / 100),
    }));

    const adjusted = adjustEntriesToTotal(entries, total);
    return adjusted.length > 0 ? Object.fromEntries(adjusted.map(item => [item.id, item.amount])) : null;
  }

  const entries = ids.map(id => ({ id, amount: total / ids.length }));
  const adjusted = adjustEntriesToTotal(entries, total);
  return adjusted.length > 0 ? Object.fromEntries(adjusted.map(item => [item.id, item.amount])) : null;
}

export function createSplitDraft(splitType, participants, amount) {
  const ids = normalizeParticipants(participants);

  if (splitType === 'equal' || ids.length === 0) {
    return {};
  }

  if (splitType === 'percentage') {
    const base = Math.floor(10000 / ids.length);
    let used = 0;

    return Object.fromEntries(ids.map((id, index) => {
      const basisPoints = index === ids.length - 1 ? 10000 - used : base;
      used += basisPoints;
      return [id, formatSplitValue(fromCents(basisPoints))];
    }));
  }

  const equalShares = buildExpenseShares({ amount, splitType: 'equal', participants: ids });
  return Object.fromEntries(ids.map(id => [id, equalShares ? formatSplitValue(equalShares[id]) : '']));
}

export function syncSplitDraft(splitType, participants, amount, prev = {}) {
  const ids = normalizeParticipants(participants);

  if (splitType === 'equal') {
    return {};
  }

  const presets = createSplitDraft(splitType, ids, amount);
  return Object.fromEntries(ids.map(id => [id, prev[id] ?? presets[id] ?? '']));
}

export function getExpenseShares(expense) {
  if (expense?.shares && Object.keys(expense.shares).length > 0) {
    const ids = normalizeParticipants(expense.participants?.length ? expense.participants : Object.keys(expense.shares));
    return Object.fromEntries(ids.map(id => [id, roundCurrency(Number.parseFloat(expense.shares[id]) || 0)]));
  }

  return buildExpenseShares({
    amount: expense?.amount,
    splitType: expense?.splitType,
    participants: expense?.participants,
    splitValues: expense?.splitValues,
  }) || {};
}

export function getSplitTypeLabel(splitType = 'equal') {
  if (splitType === 'amount') return 'Split by amount';
  if (splitType === 'percentage') return 'Split by %';
  return 'Split equally';
}
