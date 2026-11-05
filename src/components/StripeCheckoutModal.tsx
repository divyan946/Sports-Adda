import React, { useState } from 'react';
import { CreditCard, Lock, CheckCircle2, DollarSign, ShieldCheck } from 'lucide-react';
import { OrgTier, SportType } from '../types';
import { SPORT_CONFIGS } from '../data/sportConfigs';

interface StripeCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkoutType: 'registration' | 'tuition' | 'ticket';
  currentSport: SportType;
  currentTier: OrgTier;
  onPaymentSuccess: (amount: number, description: string, category: 'registration' | 'tuition' | 'tickets') => void;
}

export const StripeCheckoutModal: React.FC<StripeCheckoutModalProps> = ({
  isOpen,
  onClose,
  checkoutType,
  currentSport,
  currentTier,
  onPaymentSuccess,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cardHolder, setCardHolder] = useState('Elena Rossi (Parent Guardian)');
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');

  if (!isOpen) return null;

  const sportConfig = SPORT_CONFIGS[currentSport];

  const getDetails = () => {
    switch (checkoutType) {
      case 'registration':
        return {
          title: `${sportConfig.name} Season Registration Fee`,
          amount: 450,
          desc: 'Includes league insurance, official tournament bracket entry, and SafeSport clearance.',
          category: 'registration' as const,
        };
      case 'tuition':
        return {
          title: `Elite Academy Monthly Autopay (${sportConfig.name})`,
          amount: 280,
          desc: 'Recurring monthly subscription. Billed on the 1st of every month via Stripe Billing.',
          category: 'tuition' as const,
        };
      case 'ticket':
        return {
          title: `Championship Matchday Admission x2 Pass`,
          amount: 32,
          desc: 'General admission with digital QR turnstile scan token.',
          category: 'tickets' as const,
        };
    }
  };

  const details = getDetails();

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
      }, 1800);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#151C28] border border-[#283548] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#283548] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#1E293B] border border-[#283548] flex items-center justify-center font-bold text-white text-xs">
              stripe
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Stripe Connect Checkout</h3>
              <p className="text-[10px] text-slate-400">256-bit SSL Encrypted Payment</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white font-bold"
          >
            ✕
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-white">Payment Succeeded!</h4>
            <p className="text-xs text-slate-400">
              Webhook received and ledger updated in PostgreSQL database.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-4 text-xs">
            {/* Amount Summary */}
            <div className="bg-[#101622] rounded-xl p-4 border border-[#283548]">
              <span className="text-[11px] text-slate-400 block mb-1">Invoice Item</span>
              <p className="font-bold text-sm text-white">{details.title}</p>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{details.desc}</p>
              <div className="mt-3 pt-2 border-t border-[#283548] flex items-center justify-between">
                <span className="font-bold text-slate-300">Total Due Today:</span>
                <span className="font-mono font-black text-lg text-emerald-400">${details.amount}.00</span>
              </div>
            </div>

            {/* Simulated Card input */}
            <div className="space-y-2">
              <div>
                <label className="text-slate-400 block font-semibold mb-1">Cardholder Name</label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full bg-[#101622] border border-[#283548] text-white p-2.5 rounded-xl focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 block font-semibold mb-1">Credit / Debit Card</label>
                <div className="relative">
                  <input
                    type="text"
                    disabled
                    value={cardNumber}
                    className="w-full bg-[#101622] border border-[#283548] text-slate-300 p-2.5 rounded-xl font-mono"
                  />
                  <CreditCard className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>PCI-DSS Level 1 Certified • Zero card data stored locally</span>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
              >
                {isProcessing ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Pay ${details.amount}.00</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
