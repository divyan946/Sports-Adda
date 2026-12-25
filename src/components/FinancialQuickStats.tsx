import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FinancialMetric, OrgTier, SportType } from '../types';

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
  onOpenFintech,
  onOpenStripeCheckout,
  onOpenWithdrawal,
}) => {
  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(val);

  const metrics = [
    {
      label: 'Total Gross YTD',
      value: formatCurrency(financials.totalRevenue),
      note: '+18.4% vs last season',
      noteClass: 'text-[#6EE7B7]',
    },
    {
      label: 'Monthly Tuition (MRR)',
      value: formatCurrency(financials.monthlyRecurringTuition),
      note: '128 athletes on autopay',
      noteClass: 'text-[#8A8982]',
    },
    {
      label: 'Registration Collected',
      value: formatCurrency(financials.registrationFeesCollected),
      note: '94% roster compliance',
      noteClass: 'text-[#8A8982]',
    },
    {
      label: 'Ticket Sales',
      value: formatCurrency(financials.ticketSalesRevenue),
      note: 'QR turnstile enabled',
      noteClass: 'text-[#8A8982]',
    },
  ];

  return (
    <section className="bg-[#171815] border border-[#2C2D28] rounded-lg overflow-hidden">
      <div className="px-5 py-4 border-b border-[#2C2D28] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#F2F1EC]">Financial Summary</h2>
          <p className="text-xs text-[#A8A79F]">Tuition billing, registration fees, ticket revenue, and payouts</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenWithdrawal}
            className="px-3 py-1.5 rounded-md bg-[#2F855A] hover:bg-[#276E4B] text-white text-xs font-medium whitespace-nowrap transition-colors"
          >
            Withdraw funds
          </button>
          <button
            type="button"
            onClick={() => onOpenStripeCheckout('registration')}
            className="px-3 py-1.5 rounded-md bg-[#171815] hover:bg-[#252621] border border-[#2C2D28] text-[#F2F1EC] text-xs font-medium whitespace-nowrap transition-colors"
          >
            Test fee checkout
          </button>
          <button
            type="button"
            onClick={onOpenFintech}
            className="px-2 py-1.5 text-xs font-medium text-[#A8A79F] hover:text-[#F2F1EC] flex items-center gap-0.5 whitespace-nowrap"
          >
            <span>Ledger</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#2C2D28]">
        {metrics.map((m) => (
          <div key={m.label} className="p-5 space-y-1">
            <p className="text-xs text-[#8A8982]">{m.label}</p>
            <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-[#F2F1EC]">
              {m.value}
            </p>
            <p className={`text-xs ${m.noteClass}`}>{m.note}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
