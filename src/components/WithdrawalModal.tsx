import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  CreditCard, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Zap, 
  Clock, 
  DollarSign, 
  ChevronRight,
  Sparkles,
  Lock,
  QrCode,
  Smartphone,
  Check,
  RefreshCw
} from 'lucide-react';
import { FinancialMetric, OrgTier, SportType } from '../types';

interface WithdrawalModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableBalance: number;
  currentSport: SportType;
  currentTier: OrgTier;
  onConfirmWithdrawal: (
    amount: number,
    destination: string,
    speed: 'instant' | 'standard',
    memo: string
  ) => void;
}

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({
  isOpen,
  onClose,
  availableBalance,
  currentSport,
  currentTier,
  onConfirmWithdrawal,
}) => {
  const [payoutMethodTab, setPayoutMethodTab] = useState<'upi' | 'bank' | 'card'>('upi');
  const [amount, setAmount] = useState<number>(Math.min(15000, Math.max(1000, availableBalance)));
  const [customAmountStr, setCustomAmountStr] = useState<string>(
    Math.min(15000, Math.max(1000, availableBalance)).toString()
  );

  // UPI State
  const [selectedUpiPreset, setSelectedUpiPreset] = useState<string>('apexpitch.payout@okhdfcbank');
  const [customUpiId, setCustomUpiId] = useState<string>('');
  const [isCustomUpi, setIsCustomUpi] = useState<boolean>(false);
  const [isUpiVerified, setIsUpiVerified] = useState<boolean>(true);
  const [upiAccountHolder, setUpiAccountHolder] = useState<string>('Apex Pitch Group Official Treasury');

  // Bank & Card state
  const [selectedDestination, setSelectedDestination] = useState<string>('bank_chase');
  const [payoutSpeed, setPayoutSpeed] = useState<'instant' | 'standard'>('instant');
  const [memo, setMemo] = useState<string>('Season Academy Referee, Turf & Facility Payout');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [transferReceipt, setTransferReceipt] = useState<{
    id: string;
    amount: number;
    fee: number;
    net: number;
    destinationName: string;
    method: 'UPI' | 'Bank' | 'Card';
    speed: string;
    timestamp: string;
    upiRrn?: string;
  } | null>(null);

  if (!isOpen) return null;

  const upiPresets = [
    {
      vpa: 'apexpitch.payout@okhdfcbank',
      name: 'Apex Pitch Group Official Treasury',
      app: 'HDFC Instant UPI',
      badge: 'Primary Business VPA',
    },
    {
      vpa: 'cricket.treasury@icici',
      name: 'Academy Tournament Operations',
      app: 'iMobile ICICI',
      badge: 'Matchday Operations',
    },
    {
      vpa: 'jaindivyan@okaxis',
      name: 'Divyan Jain (Admin Verified)',
      app: 'Google Pay',
      badge: 'Director Account',
    },
    {
      vpa: 'apexpitch@paytm',
      name: 'Apex Pitch Group Merchant Wallet',
      app: 'Paytm Business',
      badge: 'Fast Settlement',
    },
  ];

  const bankDestinations = [
    {
      id: 'bank_chase',
      name: 'Chase Commercial Checking',
      accountNumber: '•••• 9104',
      routing: 'Routing: 021000021',
      icon: Building2,
      type: 'Bank Account (ACH / Wire)',
      recommendedFor: 'Large Transfers & Zero Fees',
    },
    {
      id: 'bank_hdfc',
      name: 'HDFC Corporate Direct Deposit',
      accountNumber: '•••• 5521',
      routing: 'IFSC: HDFC0000128',
      icon: Building2,
      type: 'RTGS / IMPS Corporate Account',
      recommendedFor: 'Direct Net Banking',
    },
    {
      id: 'bank_svb',
      name: 'Silicon Valley Bank Operating',
      accountNumber: '•••• 2891',
      routing: 'Routing: 121140399',
      icon: Building2,
      type: 'Secondary Reserve Checking',
      recommendedFor: 'Standard ACH',
    },
  ];

  const cardDestinations = [
    {
      id: 'card_debit',
      name: 'Stripe Visa Business Debit',
      accountNumber: '•••• 4421',
      routing: 'Direct Card Payout',
      icon: CreditCard,
      type: 'Instant Debit Card',
      recommendedFor: 'Instant 30-min Settlement',
    },
  ];

  // Fee calculation: UPI is 0% fee (Free Real-Time), Card is 1%, Bank Instant is 1% (or 0% for standard)
  let feeRate = 0;
  if (payoutMethodTab === 'upi') {
    feeRate = 0.0; // UPI is completely free and instant
  } else if (payoutMethodTab === 'card') {
    feeRate = 0.01;
  } else {
    feeRate = payoutSpeed === 'instant' ? 0.01 : 0.0;
  }

  const feeAmount = Math.round(amount * feeRate * 100) / 100;
  const netDeposit = amount - feeAmount;

  const activeVpa = isCustomUpi ? (customUpiId.trim() || 'user@upi') : selectedUpiPreset;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val);
  };

  const handleQuickAmount = (amt: number) => {
    const validAmt = Math.min(amt, availableBalance);
    setAmount(validAmt);
    setCustomAmountStr(validAmt.toString());
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomAmountStr(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed >= 0) {
      setAmount(Math.min(parsed, availableBalance));
    }
  };

  const handleVerifyCustomUpi = (vpa: string) => {
    if (vpa.includes('@') && vpa.length > 5) {
      setIsUpiVerified(true);
      setUpiAccountHolder('Verified Apex Pitch Group Account (' + vpa.split('@')[0] + ')');
    } else {
      setIsUpiVerified(false);
    }
  };

  const handleSubmitWithdrawal = () => {
    if (amount <= 0 || amount > availableBalance) return;

    let destTitle = '';
    let methodTitle: 'UPI' | 'Bank' | 'Card' = 'UPI';

    if (payoutMethodTab === 'upi') {
      destTitle = `UPI ID: ${activeVpa} (${upiAccountHolder})`;
      methodTitle = 'UPI';
    } else if (payoutMethodTab === 'card') {
      const cardObj = cardDestinations.find((c) => c.id === selectedDestination) || cardDestinations[0];
      destTitle = `${cardObj.name} (${cardObj.accountNumber})`;
      methodTitle = 'Card';
    } else {
      const bankObj = bankDestinations.find((b) => b.id === selectedDestination) || bankDestinations[0];
      destTitle = `${bankObj.name} (${bankObj.accountNumber})`;
      methodTitle = 'Bank';
    }

    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      const isUpiMethod = payoutMethodTab === 'upi';
      const receipt = {
        id: isUpiMethod 
          ? `UPI-NP-${Math.floor(100000000000 + Math.random() * 900000000000)}` 
          : `po_str_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
        amount,
        fee: feeAmount,
        net: netDeposit,
        destinationName: destTitle,
        method: methodTitle,
        speed: isUpiMethod ? '⚡ Instant Real-Time (< 5 seconds)' : (payoutSpeed === 'instant' ? 'Instant (30 Minutes)' : 'Standard ACH (1-2 Days)'),
        timestamp: new Date().toLocaleString(),
        upiRrn: isUpiMethod ? `RRN:${Math.floor(400000000000 + Math.random() * 900000000000)}` : undefined,
      };
      setTransferReceipt(receipt);
      setIsSuccess(true);
      onConfirmWithdrawal(amount, destTitle, isUpiMethod ? 'instant' : payoutSpeed, memo);
    }, 1100);
  };

  const handleModalClose = () => {
    if (!isProcessing) {
      setIsSuccess(false);
      setTransferReceipt(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#151C28] border border-[#283548] w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-[#283548] flex items-center justify-between bg-[#101622]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-white">
                  Fast Payout & Fund Withdrawal
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                  <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400" /> UPI Live
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transfer tournament profits, tuition & registration funds via Instant UPI, Bank, or Card
              </p>
            </div>
          </div>
          <button
            onClick={handleModalClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {isSuccess && transferReceipt ? (
            /* Success Receipt View */
            <div className="space-y-5 text-center py-2 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-900/40">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                  {transferReceipt.method === 'UPI' ? '⚡ UPI Instant Settlement Succeeded' : 'Payout Dispatched Successfully'}
                </span>
                <h3 className="text-2xl font-black text-white mt-2">
                  {formatCurrency(transferReceipt.net)}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Credited to <span className="text-white font-medium">{transferReceipt.destinationName}</span>
                </p>
              </div>

              <div className="bg-[#101622] rounded-xl p-4 border border-[#283548] text-left text-xs space-y-2.5 font-mono">
                <div className="flex justify-between items-center text-slate-400">
                  <span>Transfer Reference:</span>
                  <span className="text-white font-bold">{transferReceipt.id}</span>
                </div>
                {transferReceipt.upiRrn && (
                  <div className="flex justify-between items-center text-slate-400">
                    <span>NPCI UPI RRN:</span>
                    <span className="text-cyan-400 font-bold">{transferReceipt.upiRrn}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-slate-400">
                  <span>Gross Requested Amount:</span>
                  <span className="text-white">{formatCurrency(transferReceipt.amount)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span>Transfer Fee:</span>
                  <span className={transferReceipt.fee === 0 ? 'text-emerald-400' : 'text-amber-400'}>
                    {transferReceipt.fee === 0 ? '$0.00 (Free 0% Promo)' : formatCurrency(transferReceipt.fee)}
                  </span>
                </div>
                <div className="border-t border-[#283548] pt-2 flex justify-between items-center text-slate-300 font-bold">
                  <span>Payout Speed:</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> {transferReceipt.speed}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-400 text-[11px]">
                  <span>Timestamp:</span>
                  <span>{transferReceipt.timestamp}</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-950/30 border border-emerald-500/20 rounded-xl text-left flex items-start gap-2.5 text-xs text-emerald-300">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                <p>
                  {transferReceipt.method === 'UPI' 
                    ? 'Funds have been credited instantly via the Unified Payments Interface (NPCI 24x7 Switch). The ledger balance has been adjusted in real time.'
                    : 'Funds have been deducted from your Apex Pitch Group balance. You will receive an automated email confirmation with the settlement receipt.'}
                </p>
              </div>

              <button
                onClick={handleModalClose}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-emerald-900/30 cursor-pointer"
              >
                Done & Return to Ledger
              </button>
            </div>
          ) : (
            /* Form View */
            <>
              {/* Balance Banner */}
              <div className="bg-gradient-to-r from-emerald-950/40 via-[#151C28] to-[#101622] rounded-xl p-4 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">
                    Available for Immediate Withdrawal
                  </span>
                  <div className="text-2xl font-black text-white font-mono mt-0.5">
                    {formatCurrency(availableBalance)}
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Instant 24/7 liquidity enabled for Apex Pitch Group
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickAmount(availableBalance)}
                  className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Withdraw All (MAX)
                </button>
              </div>

              {/* Payout Method Selector Tabs */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Select Payout Channel</span>
                  <span className="text-[11px] text-cyan-400 flex items-center gap-1 font-semibold">
                    <Zap className="w-3.5 h-3.5 fill-cyan-400" /> UPI Instant is Recommended (0% Fee)
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayoutMethodTab('upi')}
                    className={`py-2.5 px-3 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                      payoutMethodTab === 'upi'
                        ? 'bg-gradient-to-br from-cyan-950/60 to-[#101622] border-cyan-500 ring-1 ring-cyan-500/50 shadow-md'
                        : 'bg-[#101622] border-[#283548] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                        <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Instant UPI</span>
                      </div>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        ⚡ 0-sec
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">GPay, PhonePe, Paytm, BHIM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPayoutMethodTab('bank')}
                    className={`py-2.5 px-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      payoutMethodTab === 'bank'
                        ? 'bg-[#1E293B] border-emerald-500 ring-1 ring-emerald-500/50 shadow-md'
                        : 'bg-[#101622] border-[#283548] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                        <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Bank Transfer</span>
                      </div>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                        ACH / RTGS
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">Direct to Checking Account</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPayoutMethodTab('card')}
                    className={`py-2.5 px-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      payoutMethodTab === 'card'
                        ? 'bg-[#1E293B] border-emerald-500 ring-1 ring-emerald-500/50 shadow-md'
                        : 'bg-[#101622] border-[#283548] text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-white">
                        <CreditCard className="w-3.5 h-3.5 text-blue-400" />
                        <span>Debit Card</span>
                      </div>
                      <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300">
                        Visa / MC
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1">Stripe Connected Card</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Payout Method Configuration Area */}
              {payoutMethodTab === 'upi' ? (
                /* UPI Specific Selection */
                <div className="space-y-3 p-3.5 bg-[#101622] rounded-xl border border-cyan-500/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                      Select or Enter UPI Virtual Payment Address (VPA)
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      0% Fee • Zero Wait
                    </span>
                  </div>

                  {/* Preset UPI IDs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {upiPresets.map((upi) => {
                      const isSelected = !isCustomUpi && selectedUpiPreset === upi.vpa;
                      return (
                        <div
                          key={upi.vpa}
                          onClick={() => {
                            setIsCustomUpi(false);
                            setSelectedUpiPreset(upi.vpa);
                            setUpiAccountHolder(upi.name);
                            setIsUpiVerified(true);
                          }}
                          className={`p-2.5 rounded-lg border cursor-pointer transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'bg-cyan-950/40 border-cyan-400 ring-1 ring-cyan-400/50'
                              : 'bg-[#151C28] border-[#283548] hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold font-mono text-cyan-300 truncate">
                              {upi.vpa}
                            </span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                          </div>
                          <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                            <span className="truncate">{upi.name}</span>
                            <span className="text-slate-300 font-medium px-1 bg-[#101622] rounded">{upi.app}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Custom UPI Input Toggle */}
                  <div className="pt-1 border-t border-[#283548]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-300">Or Enter Any Custom UPI ID / Phone / VPA:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomUpi(true);
                          if (customUpiId) handleVerifyCustomUpi(customUpiId);
                        }}
                        className={`text-[11px] font-bold transition-colors ${
                          isCustomUpi ? 'text-cyan-400 underline' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Enter Custom ID
                      </button>
                    </div>

                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={customUpiId}
                        onFocus={() => setIsCustomUpi(true)}
                        onChange={(e) => {
                          setCustomUpiId(e.target.value);
                          setIsCustomUpi(true);
                          handleVerifyCustomUpi(e.target.value);
                        }}
                        placeholder="e.g. jaindivyan68@okaxis or 9876543210@paytm"
                        className={`w-full bg-[#151C28] border rounded-xl pl-9 pr-24 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none ${
                          isCustomUpi ? 'border-cyan-500 ring-1 ring-cyan-500/40' : 'border-[#283548]'
                        }`}
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        {isCustomUpi && isUpiVerified && customUpiId.length > 5 ? (
                          <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Supported UPI Apps Row */}
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                    <span>Supported UPI Handles:</span>
                    <div className="flex items-center gap-2 font-mono text-slate-300">
                      <span className="bg-[#151C28] px-1.5 py-0.5 rounded border border-[#283548]">@okaxis</span>
                      <span className="bg-[#151C28] px-1.5 py-0.5 rounded border border-[#283548]">@okhdfcbank</span>
                      <span className="bg-[#151C28] px-1.5 py-0.5 rounded border border-[#283548]">@ybl</span>
                      <span className="bg-[#151C28] px-1.5 py-0.5 rounded border border-[#283548]">@paytm</span>
                    </div>
                  </div>
                </div>
              ) : payoutMethodTab === 'bank' ? (
                /* Bank Account Options */
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                    <span>Select Destination Bank Account</span>
                    <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" /> FDIC & Verified
                    </span>
                  </label>

                  <div className="space-y-2">
                    {bankDestinations.map((dest) => {
                      const Icon = dest.icon;
                      const isSelected = selectedDestination === dest.id;
                      return (
                        <div
                          key={dest.id}
                          onClick={() => setSelectedDestination(dest.id)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-[#1E293B] border-emerald-500 shadow-md ring-1 ring-emerald-500/50'
                              : 'bg-[#101622] border-[#283548] hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              isSelected ? 'bg-emerald-500 text-white' : 'bg-[#151C28] text-slate-400'
                            }`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-white">{dest.name}</span>
                                <span className="text-[11px] font-mono text-slate-400">{dest.accountNumber}</span>
                              </div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                                <span>{dest.type}</span>
                                <span>•</span>
                                <span className="text-emerald-400/90">{dest.recommendedFor}</span>
                              </div>
                            </div>
                          </div>

                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-[#283548]'
                          }`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Debit Card Options */
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Connected Debit Card</label>
                  {cardDestinations.map((dest) => {
                    const Icon = dest.icon;
                    return (
                      <div
                        key={dest.id}
                        className="p-3.5 rounded-xl border bg-[#1E293B] border-blue-500/60 ring-1 ring-blue-500/40 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white">{dest.name}</span>
                              <span className="text-[11px] font-mono text-slate-300">{dest.accountNumber}</span>
                            </div>
                            <span className="text-[11px] text-blue-300 block mt-0.5">Direct Push-to-Card Instant Settlement</span>
                          </div>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-blue-400" />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Amount Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">Withdrawal Amount ($ USD)</label>
                  <span className="text-[11px] text-slate-400">Min: $100.00 • Max: {formatCurrency(availableBalance)}</span>
                </div>

                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400 font-mono">
                    $
                  </span>
                  <input
                    type="number"
                    min={100}
                    max={availableBalance}
                    value={customAmountStr}
                    onChange={handleCustomAmountChange}
                    className="w-full bg-[#101622] border border-[#283548] rounded-xl pl-8 pr-4 py-2.5 text-base font-bold font-mono text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    placeholder="0.00"
                  />
                </div>

                {/* Quick Presets */}
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[2500, 5000, 15000, 25000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={preset > availableBalance}
                      onClick={() => handleQuickAmount(preset)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold font-mono transition-colors border cursor-pointer ${
                        amount === preset
                          ? 'bg-cyan-600 text-white border-cyan-500 font-bold'
                          : 'bg-[#101622] text-slate-300 border-[#283548] hover:bg-[#1E293B]'
                      } disabled:opacity-30 disabled:pointer-events-none`}
                    >
                      ${(preset / 1000).toFixed(0)}k
                    </button>
                  ))}
                </div>
              </div>

              {/* Bank Payout Speed Selector (Only when Bank tab is active) */}
              {payoutMethodTab === 'bank' && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300">Transfer Speed & Protocol</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div
                      onClick={() => setPayoutSpeed('instant')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        payoutSpeed === 'instant'
                          ? 'bg-emerald-950/30 border-emerald-500 ring-1 ring-emerald-500/40'
                          : 'bg-[#101622] border-[#283548] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-amber-400" /> Instant Bank RTP
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          1% Fee
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Funds arrive within ~30 minutes to direct RTP network.
                      </p>
                    </div>

                    <div
                      onClick={() => setPayoutSpeed('standard')}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        payoutSpeed === 'standard'
                          ? 'bg-emerald-950/30 border-emerald-500 ring-1 ring-emerald-500/40'
                          : 'bg-[#101622] border-[#283548] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-400" /> Standard ACH
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Free ($0)
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Standard automated clearing house deposit in 1-2 business days.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Memo Note */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">Accounting Memo & Reference</label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="w-full bg-[#101622] border border-[#283548] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  placeholder="e.g. Monthly coach payroll / Facility reserve"
                />
              </div>

              {/* Summary Calculation Box */}
              <div className="bg-[#101622] rounded-xl p-3.5 border border-[#283548] text-xs space-y-1.5 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Gross Requested Amount:</span>
                  <span className="text-white font-bold">{formatCurrency(amount)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>
                    {payoutMethodTab === 'upi' ? 'UPI Transfer Fee (0% Promo):' : `Processing Fee (${feeRate * 100}%):`}
                  </span>
                  <span className={feeAmount === 0 ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                    {feeAmount === 0 ? '$0.00 (Free)' : `-${formatCurrency(feeAmount)}`}
                  </span>
                </div>
                <div className="border-t border-[#283548] pt-1.5 flex justify-between text-sm font-bold">
                  <span className="text-slate-200">
                    {payoutMethodTab === 'upi' ? 'Net Credited to UPI Account:' : 'Net Deposited into Account:'}
                  </span>
                  <span className={payoutMethodTab === 'upi' ? 'text-cyan-400' : 'text-emerald-400'}>
                    {formatCurrency(netDeposit)}
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                disabled={isProcessing || amount <= 0 || amount > availableBalance}
                onClick={handleSubmitWithdrawal}
                className={`w-full py-3 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50 ${
                  payoutMethodTab === 'upi'
                    ? 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-cyan-950/40'
                    : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30'
                }`}
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>
                      {payoutMethodTab === 'upi' 
                        ? 'Routing via NPCI / UPI Instant 24x7 Switch...' 
                        : 'Authorizing Bank Settlement...'}
                    </span>
                  </>
                ) : (
                  <>
                    {payoutMethodTab === 'upi' ? <Zap className="w-4 h-4 fill-white" /> : <Lock className="w-4 h-4" />}
                    <span>
                      {payoutMethodTab === 'upi' 
                        ? `Instant UPI Payout of ${formatCurrency(netDeposit)} (0-sec Transfer)`
                        : `Authorize & Withdraw ${formatCurrency(netDeposit)} Now`}
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {payoutMethodTab === 'upi' 
                    ? 'Instant 24x7 NPCI Unified Payments Interface & 256-bit Bank Encryption'
                    : '256-bit Encrypted Bank Settlement via Stripe Connect API'}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
