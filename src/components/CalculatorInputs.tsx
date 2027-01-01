import { AlertCircle, ArrowDownRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  getCurrencySymbol,
  type CalculationResult,
  type CalculatorInput,
  type CalcMethod,
  type CurrencyCode,
  type TradeDirection,
} from '../utils/riskCalculator';

interface CalculatorInputsProps {
  input: CalculatorInput;
  errors: CalculationResult['errors'];
  onChange: <K extends keyof CalculatorInput>(field: K, value: CalculatorInput[K]) => void;
  onReset: () => void;
}

const RISK_PRESETS = ['0.5', '1', '1.5', '2', '3', '5'];
const SL_PERCENT_PRESETS = ['0.5', '1', '2', '3', '5', '10'];
const INR_LOT_PRESETS = ['1', '15', '25', '50', '75', '100'];
const USD_LOT_PRESETS = ['1', '10', '100', '1000'];
const INR_CAPITAL_PRESETS = [
  { label: '₹25K', value: '25000' },
  { label: '₹1L', value: '100000' },
  { label: '₹5L', value: '500000' },
  { label: '₹10L', value: '1000000' },
];
const USD_CAPITAL_PRESETS = [
  { label: '$1K', value: '1000' },
  { label: '$5K', value: '5000' },
  { label: '$10K', value: '10000' },
  { label: '$25K', value: '25000' },
];

export function CalculatorInputs({ input, errors, onChange, onReset }: CalculatorInputsProps) {
  const symbol = getCurrencySymbol(input.currency);
  const capitalPresets = input.currency === 'INR' ? INR_CAPITAL_PRESETS : USD_CAPITAL_PRESETS;
  const lotPresets = input.currency === 'INR' ? INR_LOT_PRESETS : USD_LOT_PRESETS;

  const setMethod = (method: CalcMethod) => onChange('method', method);
  const setDirection = (direction: TradeDirection) => onChange('direction', direction);
  const setCurrency = (currency: CurrencyCode) => onChange('currency', currency);

  return (
    <section
      aria-labelledby="inputs-heading"
      className="flex flex-1 flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="inputs-heading" className="text-lg font-semibold tracking-tight text-slate-900">
            Trade Parameters
          </h2>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Currency selector"
              className="inline-flex rounded-lg bg-slate-100 p-1"
            >
              {(['INR', 'USD'] as const).map((code) => {
                const active = input.currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {code === 'INR' ? '₹ INR' : '$ USD'}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              aria-label="Reset inputs to default values"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Method switcher */}
        <div>
          <span className="mb-2 block text-xs font-medium text-slate-600">
            Calculation Method
          </span>
          <div
            role="tablist"
            aria-label="Calculation method"
            className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              role="tab"
              type="button"
              id="tab-price"
              aria-selected={input.method === 'price'}
              aria-controls="method-panel"
              onClick={() => setMethod('price')}
              className={`min-h-[42px] rounded-md px-3 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                input.method === 'price'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Price Method
            </button>
            <button
              role="tab"
              type="button"
              id="tab-percent"
              aria-selected={input.method === 'percent'}
              aria-controls="method-panel"
              onClick={() => setMethod('percent')}
              className={`min-h-[42px] rounded-md px-3 py-2 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                input.method === 'percent'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              SL % Method
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {input.method === 'price'
              ? 'Uses your exact Entry Price and Stop Loss Price.'
              : 'Uses Stop Loss distance (%) directly — Entry Price is optional.'}
          </p>
        </div>

        {/* Direction toggle */}
        <div>
          <span className="mb-2 block text-xs font-medium text-slate-600">
            Trade Direction
          </span>
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Trade direction">
            <button
              type="button"
              onClick={() => setDirection('long')}
              aria-pressed={input.direction === 'long'}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                input.direction === 'long'
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span>Long (Buy)</span>
            </button>
            <button
              type="button"
              onClick={() => setDirection('short')}
              aria-pressed={input.direction === 'short'}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                input.direction === 'short'
                  ? 'border-red-700 bg-red-50 text-red-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              <span>Short (Sell)</span>
            </button>
          </div>
        </div>

        {/* Main Capital */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <label htmlFor="capital-input" className="text-sm font-medium text-slate-800 whitespace-nowrap">
              Main Capital
            </label>
            <div className="flex flex-wrap items-center gap-1">
              {capitalPresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onChange('capital', preset.value)}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    input.capital === preset.value
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <span
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-slate-500"
              aria-hidden="true"
            >
              {symbol}
            </span>
            <input
              id="capital-input"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={input.capital}
              onChange={(e) => onChange('capital', e.target.value)}
              placeholder="100000"
              aria-invalid={Boolean(errors.capital)}
              aria-describedby={errors.capital ? 'capital-error' : undefined}
              className={`h-11 w-full rounded-lg border bg-white pl-8 pr-4 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.capital
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
              }`}
            />
          </div>
          {errors.capital && (
            <p id="capital-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.capital}</span>
            </p>
          )}
        </div>

        {/* Risk per Trade (%) */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <label htmlFor="risk-percent-input" className="text-sm font-medium text-slate-800 whitespace-nowrap">
              Risk per Trade
            </label>
            <div className="flex flex-wrap items-center gap-1">
              {RISK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChange('riskPercent', preset)}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    input.riskPercent === preset
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <input
              id="risk-percent-input"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="0.1"
              value={input.riskPercent}
              onChange={(e) => onChange('riskPercent', e.target.value)}
              placeholder="1"
              aria-invalid={Boolean(errors.riskPercent)}
              aria-describedby={errors.riskPercent ? 'risk-error' : undefined}
              className={`h-11 w-full rounded-lg border bg-white pl-3.5 pr-9 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.riskPercent
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                  : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
              }`}
            />
            <span
              className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 font-mono text-sm text-slate-500"
              aria-hidden="true"
            >
              %
            </span>
          </div>
          {errors.riskPercent && (
            <p id="risk-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.riskPercent}</span>
            </p>
          )}
        </div>

        {/* Dynamic Method Panel */}
        <div
          id="method-panel"
          role="tabpanel"
          aria-labelledby={input.method === 'price' ? 'tab-price' : 'tab-percent'}
          className="space-y-3.5 border-t border-slate-100 pt-4"
        >
          {input.method === 'price' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="entry-price-input" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Entry Price
                </label>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-slate-500"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="entry-price-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={input.entryPrice}
                    onChange={(e) => onChange('entryPrice', e.target.value)}
                    placeholder="500"
                    aria-invalid={Boolean(errors.entryPrice)}
                    aria-describedby={errors.entryPrice ? 'entry-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-8 pr-3.5 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.entryPrice
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
                    }`}
                  />
                </div>
                {errors.entryPrice && (
                  <p id="entry-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.entryPrice}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sl-price-input" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Stop Loss (SL) Price
                </label>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-slate-500"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="sl-price-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={input.stopLossPrice}
                    onChange={(e) => onChange('stopLossPrice', e.target.value)}
                    placeholder="480"
                    aria-invalid={Boolean(errors.stopLossPrice)}
                    aria-describedby={errors.stopLossPrice ? 'sl-price-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-8 pr-3.5 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.stopLossPrice
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
                    }`}
                  />
                </div>
                {errors.stopLossPrice && (
                  <p id="sl-price-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.stopLossPrice}</span>
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                  <label htmlFor="sl-percent-input" className="text-sm font-medium text-slate-800 whitespace-nowrap">
                    Stop Loss Distance (%)
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {SL_PERCENT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onChange('stopLossPercent', preset)}
                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                          input.stopLossPercent === preset
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                        }`}
                      >
                        {preset}%
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative">
                  <input
                    id="sl-percent-input"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.1"
                    value={input.stopLossPercent}
                    onChange={(e) => onChange('stopLossPercent', e.target.value)}
                    placeholder="2"
                    aria-invalid={Boolean(errors.stopLossPercent)}
                    aria-describedby={errors.stopLossPercent ? 'sl-percent-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-3.5 pr-9 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.stopLossPercent
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
                    }`}
                  />
                  <span
                    className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 font-mono text-sm text-slate-500"
                    aria-hidden="true"
                  >
                    %
                  </span>
                </div>
                {errors.stopLossPercent && (
                  <p id="sl-percent-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.stopLossPercent}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <label htmlFor="entry-price-optional" className="text-sm font-medium text-slate-800">
                    Entry Price
                  </label>
                  <span className="text-xs text-slate-500">Optional · for Qty & Target Price</span>
                </div>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 font-mono text-sm text-slate-500"
                    aria-hidden="true"
                  >
                    {symbol}
                  </span>
                  <input
                    id="entry-price-optional"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={input.entryPrice}
                    onChange={(e) => onChange('entryPrice', e.target.value)}
                    placeholder="Leave blank if calculating % only"
                    aria-invalid={Boolean(errors.entryPrice)}
                    aria-describedby={errors.entryPrice ? 'entry-optional-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-8 pr-3.5 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:font-sans placeholder:text-xs placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                      errors.entryPrice
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
                    }`}
                  />
                </div>
                {errors.entryPrice && (
                  <p id="entry-optional-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.entryPrice}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Lot Size Input (applies to both methods) */}
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <label htmlFor="lot-size-input" className="text-sm font-medium text-slate-800 whitespace-nowrap">
                Lot Size
              </label>
              <div className="flex flex-wrap items-center gap-1">
                {lotPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChange('lotSize', preset)}
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      input.lotSize === preset
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative">
              <input
                id="lot-size-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={input.lotSize}
                onChange={(e) => onChange('lotSize', e.target.value)}
                placeholder="1"
                aria-invalid={Boolean(errors.lotSize)}
                aria-describedby={errors.lotSize ? 'lot-size-error' : 'lot-size-hint'}
                className={`h-11 w-full rounded-lg border bg-white pl-3.5 pr-24 font-mono text-base font-medium text-slate-900 tabular-nums transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.lotSize
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-900/10'
                }`}
              />
              <span
                className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs text-slate-500"
                aria-hidden="true"
              >
                units / lot
              </span>
            </div>
            {errors.lotSize ? (
              <p id="lot-size-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.lotSize}</span>
              </p>
            ) : (
              <p id="lot-size-hint" className="mt-1 text-xs text-slate-500">
                Use 1 for shares, or your contract lot size for F&amp;O lots to{' '}
                {input.direction === 'long' ? 'buy' : 'sell'}.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
