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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E1DB] pb-5">
        <div className="space-y-1">
          <p className="text-xs text-[#787771] font-medium">Treasury &amp; Billing</p>
          <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#141413]">
            Financial Ledger
          </h1>
          <p className="text-sm text-[#575652]">
            Registration fees, recurring tuition, ticket sales, and payout history (simulated sandbox).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenWithdrawal}
            className="px-4 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white text-xs font-medium whitespace-nowrap"
          >
            Withdraw funds
          </button>
          <button
            type="button"
            onClick={() => onOpenStripeCheckout('registration')}
            className="px-3.5 py-2 rounded-md bg-white hover:bg-[#EFEFE9] border border-[#E2E1DB] text-[#141413] text-xs font-medium whitespace-nowrap"
          >
            Test registration ($450)
          </button>
          <button
            type="button"
            onClick={() => onOpenStripeCheckout('tuition')}
            className="px-3.5 py-2 rounded-md bg-white hover:bg-[#EFEFE9] border border-[#E2E1DB] text-[#141413] text-xs font-medium whitespace-nowrap"
          >
            Test tuition ($280/mo)
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E2E1DB] rounded-lg divide-x divide-y lg:divide-y-0 divide-[#E2E1DB] overflow-hidden">
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#787771]">Available Balance</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#141413]">
            {formatCurrency(financials.totalRevenue)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#787771]">Monthly Tuition (MRR)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#141413]">
            {formatCurrency(financials.monthlyRecurringTuition)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#787771]">Registration Fees</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#141413]">
            {formatCurrency(financials.registrationFeesCollected)}
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs text-[#787771]">Ticket Sales</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#141413]">
            {formatCurrency(financials.ticketSalesRevenue)}
          </p>
        </div>
      </section>

      <section className="bg-white border border-[#E2E1DB] rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5 text-xs">
          <p className="font-semibold text-[#141413]">Connected Payout Destinations</p>
          <p className="text-[#575652] font-mono">
            UPI: apexpitch.payout@okhdfcbank · Bank ACH: Chase •••• 9104
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenWithdrawal}
          className="px-3.5 py-1.5 rounded-md border border-[#E2E1DB] bg-[#F5F5F0] hover:bg-[#EFEFE9] text-xs font-medium text-[#141413] whitespace-nowrap shrink-0"
        >
          Manage payout
        </button>
      </section>

      <section className="bg-white border border-[#E2E1DB] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E1DB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#141413]">Transactions</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#787771]" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white border border-[#E2E1DB] rounded-md px-2.5 py-1.5 text-xs text-[#141413] focus:outline-none focus:border-[#14532D]"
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
              <tr className="bg-[#F5F5F0] border-b border-[#E2E1DB] text-[#575652]">
                <th className="py-3 px-4 font-semibold">Description</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold">Sport</th>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E1DB]">
              {filteredTransactions.map((tx) => {
                const isPayout = tx.category === 'payout' || tx.category === 'withdrawal';
                return (
                  <tr key={tx.id} className="hover:bg-[#F5F5F0]/60 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium text-[#141413]">{tx.description}</p>
                      <p className="text-[11px] text-[#787771]">{tx.customer}</p>
                    </td>
                    <td className="py-3 px-3 capitalize text-[#575652]">
                      {isPayout ? 'Payout' : tx.category}
                    </td>
                    <td className="py-3 px-3 capitalize text-[#575652]">{tx.sport}</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#787771] whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3 px-3 capitalize text-[#15803D] font-medium">{tx.status}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                        isPayout ? 'text-[#B45309]' : 'text-[#141413]'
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
