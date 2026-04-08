import { getExpenseShares } from './splitHelpers';

export function calculateSettlements(users, expenses) {
  const balances = {};
  users.forEach(u => {
    balances[u.id] = 0;
  });

  expenses.forEach(exp => {
    if (balances[exp.payerId] !== undefined) {
      balances[exp.payerId] += exp.amount;
    }

    const shares = getExpenseShares(exp);

    Object.entries(shares).forEach(([id, share]) => {
      if (balances[id] !== undefined) {
        balances[id] -= share;
      }
    });
  });

  const debtors = [];
  const creditors = [];

  for (const [id, balance] of Object.entries(balances)) {
    if (balance > 0.01) creditors.push({ id, amount: balance });
    else if (balance < -0.01) debtors.push({ id, amount: -balance });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transactions = [];

  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(debtor.amount, creditor.amount);

    transactions.push({
      from: debtor.id,
      to: creditor.id,
      amount: parseFloat(amount.toFixed(2)),
    });

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return transactions;
}
