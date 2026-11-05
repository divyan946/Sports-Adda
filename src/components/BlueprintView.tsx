import React, { useState } from 'react';
import { 
  FileCode2, 
  Copy, 
  Check, 
  Layers, 
  ShieldCheck, 
  Database, 
  CreditCard, 
  Radio, 
  Sparkles,
  ExternalLink,
  ChevronDown,
  Terminal,
  Cpu
} from 'lucide-react';
import { BLUEPRINT_SPECIFICATIONS } from '../data/blueprintSpecs';

export const BlueprintView: React.FC = () => {
  const [activeSectionId, setActiveSectionId] = useState<string>('design-system');
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

  const activeSection = BLUEPRINT_SPECIFICATIONS.find((s) => s.id === activeSectionId) || BLUEPRINT_SPECIFICATIONS[0];

  const handleCopy = (code: string, key: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeKey(key);
    setTimeout(() => setCopiedCodeKey(null), 2000);
  };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#151C28] via-[#1C2638] to-[#151C28] rounded-2xl border border-[#283548] p-6 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl">📐</span>
              <h2 className="text-xl font-black text-white tracking-tight">
                Enterprise Multi-Sport System Blueprint
              </h2>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                Production-Ready
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Complete architectural documentation covering polymorphic SQL JSONB database models, Stripe Connect payment split flows, dual-tier WebSocket scoring engines, and youth COPPA / FERPA data isolation standards.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {BLUEPRINT_SPECIFICATIONS.map((section) => {
          const isActive = activeSection.id === section.id;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSectionId(section.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                isActive
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-md scale-102'
                  : 'bg-[#151C28] text-slate-400 border-[#283548] hover:text-white hover:bg-[#1E293B]'
              }`}
            >
              <span>{section.title.split(':')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Main Spec Card */}
      <div className="bg-[#151C28] rounded-2xl border border-[#283548] p-6 lg:p-8 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="border-b border-[#283548] pb-4">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="text-xl font-black text-white">{activeSection.title}</h3>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#1E293B] text-slate-300 border border-[#283548]">
              {activeSection.badge}
            </span>
          </div>
          <p className="text-sm text-slate-400">{activeSection.subtitle}</p>
        </div>

        {/* Formatted Content */}
        <div className="text-slate-300 text-sm leading-relaxed space-y-4 prose prose-invert max-w-none">
          {activeSection.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h4 key={idx} className="text-base font-black text-white mt-6 mb-2 flex items-center gap-2">
                  <span className="text-emerald-400">❖</span>
                  <span>{paragraph.replace('### ', '')}</span>
                </h4>
              );
            }
            if (paragraph.startsWith('* ')) {
              return (
                <ul key={idx} className="list-disc pl-5 space-y-1.5 text-slate-300 text-xs">
                  {paragraph.split('\n* ').map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      {item.replace(/^\* /, '')}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="text-xs text-slate-300 leading-relaxed">
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* Code Snippets if any */}
        {activeSection.codeSnippets && (
          <div className="space-y-4 pt-4 border-t border-[#283548]">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>Production Code Implementation</span>
            </h4>

            {activeSection.codeSnippets.map((snippet, idx) => {
              const codeKey = `${activeSection.id}-${idx}`;
              const isCopied = copiedCodeKey === codeKey;

              return (
                <div key={idx} className="rounded-xl border border-[#283548] overflow-hidden bg-[#0B0F17]">
                  <div className="bg-[#101622] px-4 py-2 border-b border-[#283548] flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-300 font-semibold">{snippet.filename}</span>
                    <button
                      onClick={() => handleCopy(snippet.code, codeKey)}
                      className="flex items-center gap-1.5 text-slate-400 hover:text-white px-2 py-1 rounded bg-[#151C28] hover:bg-[#1E293B] transition-colors"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span className="text-[11px]">{isCopied ? 'Copied!' : 'Copy Code'}</span>
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
};
