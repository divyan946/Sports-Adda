import React from 'react';
import { DollarSign, TrendingUp, Users, Ticket, ArrowUpRight, CheckCircle2, CreditCard, ArrowDownLeft } from 'lucide-react';
import { FinancialMetric, OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface FinancialQuickStatsProps {
  financials: FinancialMetric;
  currentSport: SportType;
  currentTier: OrgTier;
  onOpenFintech: () => void;
  onOpenStripeCheckout: (type: 'registration' | 'tuition' | 'ticket') => void;
  onOpenWithdrawal: () => void;
}

export const FinancialQuickStats: React.FC<FinancialQuickStatsProps> = ({
  financials,
  currentSport,
  currentTier,
  onOpenFintech,
  onOpenStripeCheckout,
  onOpenWithdrawal,
}) => {
  const sportConfig = SPORT_CONFIGS[currentSport];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight">Fintech & Revenue Engine</h3>
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              <CheckCircle2 className="w-3 h-3" /> Stripe Connected
            </span>
          </div>
          <p className="text-xs text-slate-400">Automated tuition subscriptions, match tickets, & instant bank payouts</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenWithdrawal}
            className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-all shadow-sm cursor-pointer"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Withdraw Funds</span>
          </button>
          <button
            onClick={() => onOpenStripeCheckout('registration')}
            className="px-3 py-1.5 bg-[#1E293B] hover:bg-[#283548] border border-[#3B82F6]/40 text-blue-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Pay Fee Demo</span>
          </button>
          <button
            onClick={onOpenFintech}
            className="px-3 py-1.5 bg-[#101622] hover:bg-[#1E293B] border border-[#283548] text-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shadow-sm"
          >
            <span>Full Ledger</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Gross Revenue */}
        <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Total Gross YTD</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {formatCurrency(financials.totalRevenue)}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-1 font-semibold">
            <TrendingUp className="w-3 h-3" /> +18.4% vs last season
          </div>
        </div>

        {/* Monthly Recurring Tuition */}
        <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Monthly Auto-Tuition (MRR)</span>
            <span className="text-xs font-mono text-blue-400">AUTO</span>
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {formatCurrency(financials.monthlyRecurringTuition)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">128 Athletes on Autopay</p>
        </div>

        {/* Registration Fees */}
        <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Registration Collected</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {formatCurrency(financials.registrationFeesCollected)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">94% Roster compliance</p>
        </div>

        {/* Matchday Ticket Sales */}
        <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Digital Ticket Sales</span>
            <Ticket className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-white font-mono">
            {formatCurrency(financials.ticketSalesRevenue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">QR gate check-in enabled</p>
        </div>
      </div>
    </div>
  );
};
