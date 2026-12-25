import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { BLUEPRINT_SPECIFICATIONS } from '../data/blueprintSpecs';

export const BlueprintView: React.FC = () => {
  const [activeSectionId, setActiveSectionId] = useState<string>(BLUEPRINT_SPECIFICATIONS[0].id);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);

  const activeSection =
    BLUEPRINT_SPECIFICATIONS.find((s) => s.id === activeSectionId) || BLUEPRINT_SPECIFICATIONS[0];

  const handleCopy = (code: string, key: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCodeKey(key);
    setTimeout(() => setCopiedCodeKey(null), 1800);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="border-b border-[#E2E1DB] pb-5 space-y-1">
        <p className="text-xs text-[#787771] font-medium">Architecture &amp; Reference</p>
        <h1 className="font-display text-3xl font-bold uppercase tracking-tight text-[#141413]">
          System Blueprint
        </h1>
        <p className="text-sm text-[#575652] max-w-2xl">
          Data models, payment flow architecture, live scoring protocols, and privacy separation rules.
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {BLUEPRINT_SPECIFICATIONS.map((section) => {
          const isActive = activeSection.id === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSectionId(section.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap border transition-colors ${
                isActive
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-[#575652] border-[#E2E1DB] hover:text-[#141413]'
              }`}
            >
              {section.title.split(':')[0]}
            </button>
          );
        })}
      </div>

      <article className="bg-white border border-[#E2E1DB] rounded-lg p-6 lg:p-8 space-y-5">
        <div className="border-b border-[#E2E1DB] pb-4 space-y-1">
          <p className="text-[11px] font-mono text-[#787771]">{activeSection.badge}</p>
          <h2 className="text-lg font-semibold text-[#141413]">{activeSection.title}</h2>
          <p className="text-xs text-[#575652]">{activeSection.subtitle}</p>
        </div>

        <div className="space-y-4">
          {activeSection.content.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={idx} className="text-sm font-semibold text-[#141413] pt-2">
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('* ')) {
              return (
                <ul key={idx} className="list-disc pl-5 space-y-1 text-xs text-[#575652]">
                  {paragraph.split('\n* ').map((item, i) => (
                    <li key={i} className="leading-relaxed">
                      {item.replace(/^\* /, '')}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="text-xs text-[#575652] leading-relaxed">
                {paragraph}
              </p>
            );
          })}
        </div>

        {activeSection.codeSnippets && (
          <div className="space-y-4 pt-4 border-t border-[#E2E1DB]">
            {activeSection.codeSnippets.map((snippet, idx) => {
              const codeKey = `${activeSection.id}-${idx}`;
              const isCopied = copiedCodeKey === codeKey;
              return (
                <div key={idx} className="rounded-md border border-[#E2E1DB] overflow-hidden">
                  <div className="bg-[#F5F5F0] px-4 py-2 border-b border-[#E2E1DB] flex items-center justify-between text-xs">
                    <span className="font-mono text-[#141413] font-medium">{snippet.filename}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(snippet.code, codeKey)}
                      className="flex items-center gap-1 text-[#575652] hover:text-[#141413]"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-4 bg-[#141413] text-xs font-mono text-[#E7E5DF] overflow-x-auto leading-relaxed">
                    <code>{snippet.code}</code>
                  </pre>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </div>
  );
};
