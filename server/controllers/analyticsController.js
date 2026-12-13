import Transaction from '../models/Transaction.js';

export async function getAnalytics(req, res) {
  const user = req.user._id;
  const [totals, categoryTotals, transactionCount] = await Promise.all([
    Transaction.aggregate([
      { $match: { user } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.aggregate([
      { $match: { user, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
    ]),
    Transaction.countDocuments({ user }),
  ]);

  const income = totals.find((item) => item._id === 'income')?.total || 0;
  const expenses = totals.find((item) => item._id === 'expense')?.total || 0;
  const byCategory = Object.fromEntries(
    categoryTotals.map((item) => [item._id, item.total]),
  );

  return res.json({
    income,
    expenses,
    balance: income - expenses,
    savingsRate: income ? Math.round(((income - expenses) / income) * 100) : 0,
    byCategory,
    transactions: transactionCount,
  });
}
