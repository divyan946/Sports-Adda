import React, { useState } from 'react';
import { X, Building2, CreditCard, Smartphone, CheckCircle2, Lock } from 'lucide-react';
import { OrgTier, SportType } from '../types';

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

const UPI_PRESETS = [
  { vpa: 'apexpitch.payout@okhdfcbank', name: 'Apex Pitch Group Treasury', app: 'HDFC UPI' },
  { vpa: 'cricket.treasury@icici', name: 'Tournament Operations', app: 'ICICI' },
  { vpa: 'jaindivyan@okaxis', name: 'Divyan Jain', app: 'Google Pay' },
];

const BANK_ACCOUNTS = [
  { id: 'bank_chase', name: 'Chase Commercial Checking', accountNumber: '•••• 9104', type: 'ACH / Wire' },
  { id: 'bank_hdfc', name: 'HDFC Corporate Deposit', accountNumber: '•••• 5521', type: 'RTGS / IMPS' },
];

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({
  isOpen,
  onClose,
  availableBalance,
  onConfirmWithdrawal,
}) => {
  const [method, setMethod] = useState<'upi' | 'bank' | 'card'>('upi');
  const [amount, setAmount] = useState<number>(Math.min(15000, Math.max(1000, availableBalance)));
  const [amountStr, setAmountStr] = useState<string>(
    Math.min(15000, Math.max(1000, availableBalance)).toString()
  );
  const [selectedVpa, setSelectedVpa] = useState<string>(UPI_PRESETS[0].vpa);
  const [customVpa, setCustomVpa] = useState<string>('');
  const [selectedBank, setSelectedBank] = useState<string>(BANK_ACCOUNTS[0].id);
  const [speed, setSpeed] = useState<'instant' | 'standard'>('instant');
  const [memo, setMemo] = useState<string>('Season referee and facility payout');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<{
    id: string;
    net: number;
    destination: string;
    speedLabel: string;
  } | null>(null);

  if (!isOpen) return null;

  const feeRate = method === 'upi' ? 0 : method === 'card' ? 0.01 : speed === 'instant' ? 0.01 : 0;
  const feeAmount = Math.round(amount * feeRate * 100) / 100;
  const netDeposit = Math.max(0, amount - feeAmount);
  const activeVpa = customVpa.trim() || selectedVpa;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  const handleAmountChange = (value: string) => {
    setAmountStr(value);
    const parsed = parseFloat(value);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      setAmount(Math.min(parsed, availableBalance));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > availableBalance) return;
    setIsProcessing(true);

    const bank = BANK_ACCOUNTS.find((b) => b.id === selectedBank) || BANK_ACCOUNTS[0];
    const destination =
      method === 'upi'
        ? `UPI ${activeVpa}`
        : method === 'card'
        ? 'Visa Business Debit •••• 4421'
        : `${bank.name} (${bank.accountNumber})`;

    const speedLabel =
      method === 'upi'
        ? 'UPI instant (sandbox)'
        : speed === 'instant'
        ? 'Instant transfer'
        : 'Standard ACH (1–2 business days)';

    setTimeout(() => {
      setIsProcessing(false);
      setReceipt({
        id: `PO-${Math.floor(100000 + Math.random() * 900000)}`,
        net: netDeposit,
        destination,
        speedLabel,
      });
      onConfirmWithdrawal(amount, destination, method === 'upi' ? 'instant' : speed, memo);
    }, 650);
  };

  const handleClose = () => {
    if (isProcessing) return;
    setReceipt(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141413]/45">
      <div className="bg-white border border-[#E2E1DB] w-full max-w-lg rounded-lg shadow-[0_16px_48px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-[#E2E1DB] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#141413]">Withdraw Funds</h2>
            <p className="text-xs text-[#787771]">Simulated payout to UPI, bank, or debit card</p>
          </div>
          <button type="button" onClick={handleClose} className="p-1 text-[#787771] hover:text-[#141413]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto text-xs">
          {receipt ? (
            <div className="py-4 space-y-4 text-center">
              <CheckCircle2 className="w-9 h-9 text-[#15803D] mx-auto" />
              <div className="space-y-1">
                <p className="text-xs text-[#787771]">Payout recorded</p>
                <p className="font-mono text-2xl font-semibold tabular-nums text-[#141413]">
                  {formatCurrency(receipt.net)}
                </p>
              </div>
              <div className="bg-[#F5F5F0] border border-[#E2E1DB] rounded-md p-4 text-left space-y-2 font-mono">
                <div className="flex justify-between gap-2">
                  <span className="text-[#787771]">Reference</span>
                  <span className="text-[#141413]">{receipt.id}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#787771]">Destination</span>
                  <span className="text-[#141413] text-right truncate">{receipt.destination}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#787771]">Settlement</span>
                  <span className="text-[#141413]">{receipt.speedLabel}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2.5 bg-[#14532D] hover:bg-[#166534] text-white font-medium rounded-md"
              >
                Return to ledger
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center justify-between p-3.5 bg-[#F5F5F0] border border-[#E2E1DB] rounded-md">
                <div>
                  <p className="text-[11px] text-[#787771]">Available balance</p>
                  <p className="font-mono text-xl font-semibold tabular-nums text-[#141413]">
                    {formatCurrency(availableBalance)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAmount(availableBalance);
                    setAmountStr(availableBalance.toString());
                  }}
                  className="px-2.5 py-1.5 rounded border border-[#E2E1DB] bg-white hover:bg-[#EFEFE9] text-[#141413] font-medium"
                >
                  Use max
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'upi', label: 'UPI', icon: Smartphone },
                  { id: 'bank', label: 'Bank', icon: Building2 },
                  { id: 'card', label: 'Card', icon: CreditCard },
                ] as const).map((item) => {
                  const Icon = item.icon;
                  const active = method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`py-2 px-3 rounded-md border flex items-center justify-center gap-1.5 font-medium transition-colors ${
                        active
                          ? 'bg-[#EEF5F0] border-[#14532D] text-[#14532D]'
                          : 'bg-white border-[#E2E1DB] text-[#575652] hover:text-[#141413]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {method === 'upi' && (
                <div className="space-y-2.5">
                  <div className="space-y-1.5">
                    {UPI_PRESETS.map((u) => (
                      <button
                        key={u.vpa}
                        type="button"
                        onClick={() => {
                          setSelectedVpa(u.vpa);
                          setCustomVpa('');
                        }}
                        className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between ${
                          !customVpa && selectedVpa === u.vpa
                            ? 'bg-[#EEF5F0] border-[#14532D]'
                            : 'bg-white border-[#E2E1DB] hover:bg-[#F5F5F0]'
                        }`}
                      >
                        <div>
                          <p className="font-mono font-medium text-[#141413]">{u.vpa}</p>
                          <p className="text-[11px] text-[#787771]">{u.name}</p>
                        </div>
                        <span className="text-[11px] text-[#787771]">{u.app}</span>
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={customVpa}
                    onChange={(e) => setCustomVpa(e.target.value)}
                    placeholder="Or enter custom UPI ID (name@bank)"
                    className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 font-mono text-[#141413] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              )}

              {method === 'bank' && (
                <div className="space-y-2.5">
                  {BANK_ACCOUNTS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBank(b.id)}
                      className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between ${
                        selectedBank === b.id
                          ? 'bg-[#EEF5F0] border-[#14532D]'
                          : 'bg-white border-[#E2E1DB] hover:bg-[#F5F5F0]'
                      }`}
                    >
                      <div>
                        <p className="font-medium text-[#141413]">{b.name}</p>
                        <p className="font-mono text-[11px] text-[#787771]">
                          {b.accountNumber} · {b.type}
                        </p>
                      </div>
                    </button>
                  ))}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSpeed('instant')}
                      className={`p-2 rounded-md border text-left ${
                        speed === 'instant' ? 'bg-[#EEF5F0] border-[#14532D]' : 'bg-white border-[#E2E1DB]'
                      }`}
                    >
                      <p className="font-medium text-[#141413]">Instant (1% fee)</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeed('standard')}
                      className={`p-2 rounded-md border text-left ${
                        speed === 'standard' ? 'bg-[#EEF5F0] border-[#14532D]' : 'bg-white border-[#E2E1DB]'
                      }`}
                    >
                      <p className="font-medium text-[#141413]">Standard ACH (free)</p>
                    </button>
                  </div>
                </div>
              )}

              {method === 'card' && (
                <div className="p-3 bg-[#F5F5F0] border border-[#E2E1DB] rounded-md">
                  <p className="font-medium text-[#141413]">Visa Business Debit •••• 4421</p>
                  <p className="text-[11px] text-[#787771] mt-0.5">1% transfer fee applies</p>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-medium text-[#575652] block">Amount (USD)</label>
                <input
                  type="number"
                  min={1}
                  max={availableBalance}
                  value={amountStr}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 font-mono text-base font-semibold tabular-nums text-[#141413] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-medium text-[#575652] block">Memo</label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  className="w-full bg-white border border-[#E2E1DB] rounded-md px-3 py-2 text-[#141413] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div className="p-3 bg-[#F5F5F0] border border-[#E2E1DB] rounded-md space-y-1 font-mono">
                <div className="flex justify-between text-[#575652]">
                  <span>Fee</span>
                  <span>{feeAmount === 0 ? '$0.00' : `−${formatCurrency(feeAmount)}`}</span>
                </div>
                <div className="flex justify-between font-semibold text-[#141413] pt-1 border-t border-[#E2E1DB]">
                  <span>Net payout</span>
                  <span>{formatCurrency(netDeposit)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing || amount <= 0 || amount > availableBalance}
                className="w-full py-2.5 bg-[#14532D] hover:bg-[#166534] text-white font-medium rounded-md flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{isProcessing ? 'Processing...' : `Confirm payout of ${formatCurrency(netDeposit)}`}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
