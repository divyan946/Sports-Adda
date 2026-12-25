import React, { useState } from 'react';
import { Filter } from 'lucide-react';
import { FinancialMetric, OrgTier, SportType } from '../types';

interface FinancialHubProps {
  financials: FinancialMetric;
  currentSport: SportType;
  currentTier: OrgTier;
  onOpenStripeCheckout: (type: 'registration' | 'tuition' | 'ticket') => void;
  onOpenWithdrawal: () => void;
}

export const FinancialHub: React.FC<FinancialHubProps> = ({
  financials,
  onOpenStripeCheckout,
  onOpenWithdrawal,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const filteredTransactions = financials.recentTransactions.filter((tx) => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'payout') return tx.category === 'payout' || tx.category === 'withdrawal';
    return tx.category === filterCategory;
  });

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#2C2D28] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#8A8982] font-medium">Treasury &amp; Billing</p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#F2F1EC]">
            Financial Ledger
          </h1>
          <p className="text-sm text-[#A8A79F]">
            Registration fees, recurring tuition, ticket sales, and payout history (simulated sandbox).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenWithdrawal}
            className="px-4 py-2 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium whitespace-nowrap"
          >
            Withdraw funds
          </button>
          <button
            type="button"
            onClick={() => onOpenStripeCheckout('registration')}
            className="px-3.5 py-2 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] text-xs font-medium whitespace-nowrap"
          >
            Test registration ($450)
          </button>
          <button
            type="button"
            onClick={() => onOpenStripeCheckout('tuition')}
            className="px-3.5 py-2 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] text-xs font-medium whitespace-nowrap"
          >
            Test tuition ($280/mo)
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 bg-[#171815] border border-[#2C2D28] rounded-lg divide-x divide-y lg:divide-y-0 divide-[#2C2D28] overflow-hidden">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#8A8982]">Available Balance</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#F2F1EC]">
            {formatCurrency(financials.totalRevenue)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#8A8982]">Monthly Tuition (MRR)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#F2F1EC]">
            {formatCurrency(financials.monthlyRecurringTuition)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#8A8982]">Registration Fees</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#F2F1EC]">
            {formatCurrency(financials.registrationFeesCollected)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#8A8982]">Ticket Sales</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#F2F1EC]">
            {formatCurrency(financials.ticketSalesRevenue)}
          </p>
        </div>
      </section>

      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 text-xs">
          <p className="font-semibold text-[#F2F1EC]">Connected Payout Destinations</p>
          <p className="text-[#A8A79F] font-mono">
            UPI: apexpitch.payout@okhdfcbank · Bank ACH: Chase •••• 9104
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenWithdrawal}
          className="px-3.5 py-1.5 rounded-md border border-[#2C2D28] bg-[#0F100E] hover:bg-[#252621] text-xs font-medium text-[#F2F1EC] whitespace-nowrap shrink-0"
        >
          Manage payout
        </button>
      </section>

      <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#2C2D28] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#F2F1EC]">Transactions</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#8A8982]" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-[#171815] border border-[#2C2D28] rounded-md px-2.5 py-1.5 text-xs text-[#F2F1EC] focus:outline-none focus:border-[#2F855A]"
            >
              <option value="all">All categories</option>
              <option value="payout">Payouts &amp; withdrawals</option>
              <option value="registration">Registration</option>
              <option value="tuition">Tuition</option>
              <option value="tickets">Tickets</option>
              <option value="merch">Merchandise</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#0F100E] border-b border-[#2C2D28] text-[#A8A79F]">
                <th className="py-3 px-4 font-semibold">Description</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold">Sport</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2C2D28]">
              {filteredTransactions.map((tx) => {
                const isPayout = tx.category === 'payout' || tx.category === 'withdrawal';
                return (
                  <tr key={tx.id} className="hover:bg-[#1F201C]/70 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#F2F1EC]">{tx.description}</p>
                      <p className="text-[11px] text-[#8A8982]">{tx.customer}</p>
                    </td>
                    <td className="py-3 px-3 capitalize text-[#A8A79F]">
                      {isPayout ? 'Payout' : tx.category}
                    </td>
                    <td className="py-3 px-3 capitalize text-[#A8A79F]">{tx.sport}</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#8A8982] whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3 px-3 capitalize text-[#6EE7B7] font-medium">{tx.status}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                        isPayout ? 'text-[#FBBF24]' : 'text-[#F2F1EC]'
                      }`}
                    >
                      {isPayout ? `−${formatCurrency(tx.amount)}` : `+${formatCurrency(tx.amount)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
