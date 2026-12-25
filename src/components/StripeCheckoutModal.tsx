import React, { useState } from 'react';
import { Lock, CheckCircle2, X } from 'lucide-react';
import { OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface StripeCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkoutType: 'registration' | 'tuition' | 'ticket';
  currentSport: SportType;
  currentTier: OrgTier;
  onPaymentSuccess: (
    amount: number,
    description: string,
    category: 'registration' | 'tuition' | 'tickets'
  ) => void;
}

export const StripeCheckoutModal: React.FC<StripeCheckoutModalProps> = ({
  isOpen,
  onClose,
  checkoutType,
  currentSport,
  onPaymentSuccess,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cardHolder, setCardHolder] = useState('Elena Rossi');
  const [cardNumber] = useState('•••• •••• •••• 4242');

  if (!isOpen) return null;

  const sportConfig = SPORT_CONFIGS[currentSport];
  const details =
    checkoutType === 'registration'
      ? {
          title: `${sportConfig.name} Season Registration`,
          amount: 450,
          desc: 'Includes league insurance, bracket entry, and SafeSport clearance.',
          category: 'registration' as const,
        }
      : checkoutType === 'tuition'
      ? {
          title: `Academy Monthly Tuition (${sportConfig.name})`,
          amount: 280,
          desc: 'Recurring monthly billing on the 1st of each month.',
          category: 'tuition' as const,
        }
      : {
          title: 'Matchday Admission (2 Passes)',
          amount: 32,
          desc: 'General admission with QR turnstile check-in.',
          category: 'tickets' as const,
        };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      onPaymentSuccess(details.amount, details.title, details.category);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 1400);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#141413]/45 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E1DB] rounded-lg w-full max-w-md p-6 shadow-[0_16px_48px_rgba(20,20,19,0.18)] space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2E1DB] pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#141413]">Payment Checkout (Sandbox)</h3>
            <p className="text-[11px] text-[#787771]">Simulated transaction recorded to local ledger</p>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-[#787771] hover:text-[#141413]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-9 h-9 text-[#15803D] mx-auto" />
            <h4 className="text-sm font-semibold text-[#141413]">Payment recorded</h4>
            <p className="text-xs text-[#575652]">The financial ledger has been updated.</p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-4 text-xs">
            <div className="bg-[#F5F5F0] border border-[#E2E1DB] rounded-md p-4 space-y-1.5">
              <p className="font-semibold text-sm text-[#141413]">{details.title}</p>
              <p className="text-[#575652] leading-relaxed">{details.desc}</p>
              <div className="pt-2.5 mt-2 border-t border-[#E2E1DB] flex items-center justify-between">
                <span className="text-[#575652]">Total due</span>
                <span className="font-mono text-lg font-semibold tabular-nums text-[#141413]">
                  ${details.amount}.00
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[#575652] font-medium block">Cardholder name</label>
              <input
                type="text"
                required
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value)}
                className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[#575652] font-medium block">Test card</label>
              <input
                type="text"
                disabled
                value={cardNumber}
                className="w-full bg-[#F5F5F0] border border-[#E2E1DB] rounded-md px-3 py-2 font-mono text-[#575652]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-md border border-[#E2E1DB] text-[#575652] hover:text-[#141413] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-4 py-2 rounded-md bg-[#14532D] hover:bg-[#166534] text-white font-medium flex items-center gap-1.5 disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isProcessing ? 'Processing...' : `Pay $${details.amount}.00`}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
