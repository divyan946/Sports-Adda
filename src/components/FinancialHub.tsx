import React, { useState } from 'react';
import { 
  CreditCard, 
  DollarSign, 
  ArrowUpRight, 
  ArrowRight,
  Download, 
  CheckCircle2, 
  Clock, 
  Users, 
  Ticket, 
  Zap,
  Filter,
  Layers,
  Building2,
  ShieldCheck,
  ArrowDownLeft
} from 'lucide-react';
import { FinancialMetric, OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface FinancialHubProps {
  financials: FinancialMetric;
  currentSport: SportType;
  currentTier: OrgTier;
  onOpenStripeCheckout: (type: 'registration' | 'tuition' | 'ticket') => void;
  onOpenWithdrawal: () => void;
}

export const FinancialHub: React.FC<FinancialHubProps> = ({
  financials,
  currentSport,
  currentTier,
  onOpenStripeCheckout,
  onOpenWithdrawal,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const sportConfig = SPORT_CONFIGS[currentSport];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const filteredTransactions = financials.recentTransactions.filter((tx) => {
    if (filterCategory === 'all') return true;
    if (filterCategory === 'payout') return tx.category === 'payout' || tx.category === 'withdrawal';
    return tx.category === filterCategory;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-black text-white">
              Stripe Connect Billing & Financial Engine
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Multi-sport registration payments, automated recurring academy tuition, & digital mobile ticketing
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenWithdrawal}
            className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 transition-all border border-emerald-400/30 cursor-pointer"
          >
            <ArrowDownLeft className="w-4 h-4 text-emerald-200" />
            <span>Withdraw Funds / Instant Payout</span>
          </button>
          <button
            onClick={() => onOpenStripeCheckout('registration')}
            className="px-3.5 py-2 bg-[#1E293B] hover:bg-[#283548] text-slate-200 border border-[#283548] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Process Test Registration ($450)</span>
          </button>
          <button
            onClick={() => onOpenStripeCheckout('tuition')}
            className="px-3.5 py-2 bg-[#1E293B] hover:bg-[#283548] text-slate-200 border border-[#283548] rounded-xl text-xs font-semibold flex items-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 text-blue-400" />
            <span>Setup Monthly Autopay ($280/mo)</span>
          </button>
        </div>
      </div>

      {/* Stripe Connect Account Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="bg-[#151C28] rounded-2xl p-4 border border-[#283548] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 block mb-1">Total Available Balance</span>
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Live Ready
            </span>
          </div>
          <p className="text-2xl font-black text-white font-mono">{formatCurrency(financials.totalRevenue)}</p>
          <button
            onClick={onOpenWithdrawal}
            className="mt-2 w-full py-1 px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <span>Request Bank Payout</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-[#151C28] rounded-2xl p-4 border border-[#283548]">
          <span className="text-xs text-slate-400 block mb-1">Monthly Auto-Tuition (MRR)</span>
          <p className="text-2xl font-black text-white font-mono">{formatCurrency(financials.monthlyRecurringTuition)}</p>
          <span className="text-[11px] text-slate-400 block mt-1">Next cycle on 1st of month</span>
        </div>

        <div className="bg-[#151C28] rounded-2xl p-4 border border-[#283548]">
          <span className="text-xs text-slate-400 block mb-1">Registration Fees</span>
          <p className="text-2xl font-black text-white font-mono">{formatCurrency(financials.registrationFeesCollected)}</p>
          <span className="text-[11px] text-slate-400 block mt-1">94% athlete compliance</span>
        </div>

        <div className="bg-[#151C28] rounded-2xl p-4 border border-[#283548]">
          <span className="text-xs text-slate-400 block mb-1">Match Ticket Gross</span>
          <p className="text-2xl font-black text-white font-mono">{formatCurrency(financials.ticketSalesRevenue)}</p>
          <span className="text-[11px] text-slate-400 block mt-1">Verified QR admissions</span>
        </div>
      </div>

      {/* Connected Payout Destination Banner */}
      <div className="bg-gradient-to-r from-[#151C28] via-[#101622] to-[#151C28] rounded-2xl border border-[#283548] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Zap className="w-5 h-5 fill-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white">Instant UPI & Direct Bank Deposit Active</span>
              <span className="text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded">
                ⚡ 0-sec Settlement
              </span>
              <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                FDIC Verified
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Primary VPA: <span className="text-cyan-300 font-mono">sportsadda.payout@okhdfcbank</span> • Bank ACH: <span className="text-slate-300 font-mono">Chase •••• 9104</span>
            </p>
          </div>
        </div>

        <button
          onClick={onOpenWithdrawal}
          className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-cyan-950/40 transition-all shrink-0 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 fill-white" />
          <span>Withdraw via UPI / Bank</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Transaction Log & Filter */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] shadow-lg overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#283548] pb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Stripe Transaction Ledger & Invoices</h3>
            <p className="text-xs text-slate-400">Real-time webhook verified ledger entries and bank settlements</p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-[#101622] border border-[#283548] text-xs text-slate-200 px-3 py-1.5 rounded-xl focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="payout">Bank Withdrawals & Payouts</option>
              <option value="registration">Registration Fees</option>
              <option value="tuition">Academy Monthly Tuition</option>
              <option value="tickets">Matchday Tickets</option>
              <option value="merch">Merchandise & Gear</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#101622] text-slate-400 font-bold uppercase border-b border-[#283548]">
                <th className="py-3 px-4">Transaction / Payer</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Sport & Tier</th>
                <th className="py-3 px-3">Timestamp</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#283548] text-slate-200">
              {filteredTransactions.map((tx) => {
                const isPayout = tx.category === 'payout' || tx.category === 'withdrawal';
                return (
                  <tr key={tx.id} className="hover:bg-[#1E293B]/50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-bold text-white text-xs">{tx.description}</p>
                      <span className="text-[11px] text-slate-400 font-medium">Recipient / Payer: {tx.customer}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        isPayout 
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30' 
                          : 'bg-[#1E293B] text-slate-300 border-[#283548]'
                      }`}>
                        {isPayout ? 'Bank Payout' : tx.category}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-slate-300 capitalize font-medium">{tx.sport}</span>
                      <span className="text-slate-500 text-[10px] block uppercase">{tx.tier}</span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-400">{tx.date}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border flex items-center gap-1 w-fit ${
                        isPayout
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}>
                        <CheckCircle2 className="w-3 h-3" /> {tx.status}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-mono font-bold text-sm ${
                      isPayout ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {isPayout ? `-${formatCurrency(tx.amount)}` : `+${formatCurrency(tx.amount)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
