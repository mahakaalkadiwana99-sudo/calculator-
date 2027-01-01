import { useEffect, useMemo, useState } from 'react';
import { CalculatorInputs } from './components/CalculatorInputs';
import { FormulaGuide } from './components/FormulaGuide';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RiskSummaryPanel } from './components/RiskSummaryPanel';
import { TargetsTable } from './components/TargetsTable';
import { TopBar } from './components/TopBar';
import {
  calculateRisk,
  DEFAULT_INPUTS,
  formatTradePlanSummary,
  type CalculatorInput,
} from './utils/riskCalculator';

const STORAGE_KEY = 'riskdesk_calculator_state_v1';

function loadInitialInputs(): CalculatorInput {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INPUTS;
    const parsed = JSON.parse(raw) as Partial<CalculatorInput>;
    return {
      ...DEFAULT_INPUTS,
      ...parsed,
      method: parsed.method === 'percent' ? 'percent' : 'price',
      direction: parsed.direction === 'short' ? 'short' : 'long',
      currency: parsed.currency === 'USD' ? 'USD' : 'INR',
    };
  } catch {
    return DEFAULT_INPUTS;
  }
}

export default function App() {
  const [input, setInput] = useState<CalculatorInput>(loadInitialInputs);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculateRisk(input), [input]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [input]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleChange = <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => {
    setInput((prev) => ({ ...prev, [field]: value }));
    setCopied(false);
  };

  const handleReset = () => {
    setInput(DEFAULT_INPUTS);
    setCopied(false);
  };

  const handleCopyPlan = async () => {
    if (!result.valid) return;
    const summary = formatTradePlanSummary(result, input.currency);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      // Fallback for restricted iframe clipboard permissions
      const textarea = document.createElement('textarea');
      textarea.value = summary;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopBar canCopy={result.valid} copied={copied} onCopyPlan={handleCopyPlan} />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Page Heading */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Position Size &amp; Risk Calculator
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Size every trade using either Entry &amp; Stop Loss price or Stop Loss percentage, then check projected profits at 1:2, 1:3, and custom targets.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton />
          </div>
        </header>

        {/* Primary Two-Column Workspace */}
        <div
          id="calculator"
          className="scroll-mt-20 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
        >
          <div className="flex flex-col lg:col-span-5">
            <CalculatorInputs
              input={input}
              errors={result.errors}
              onChange={handleChange}
              onReset={handleReset}
            />
          </div>

          <div className="flex flex-col lg:col-span-7">
            <RiskSummaryPanel result={result} currency={input.currency} />
          </div>
        </div>

        {/* Full-Width Profit Targets Table at Bottom */}
        <div className="mt-8">
          <TargetsTable
            result={result}
            currency={input.currency}
            customRatio={input.customRatio}
            onCustomRatioChange={(value) => handleChange('customRatio', value)}
          />
        </div>

        {/* Formula Guide */}
        <div className="mt-12">
          <FormulaGuide />
        </div>
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>RiskDesk · Trade calculations run locally in your browser.</span>
          <span>Educational planning tool · Verify brokerage fees and slippage separately.</span>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
