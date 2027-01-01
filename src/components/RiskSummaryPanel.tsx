import { AlertTriangle } from 'lucide-react';
import {
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  type CalculationResult,
  type CurrencyCode,
} from '../utils/riskCalculator';

interface RiskSummaryPanelProps {
  result: CalculationResult;
  currency: CurrencyCode;
}

export function RiskSummaryPanel({ result, currency }: RiskSummaryPanelProps) {
  if (!result.valid) {
    const firstError = Object.values(result.errors)[0] ?? 'Check your inputs to calculate trade risk.';
    return (
      <section
        aria-labelledby="summary-heading"
        className="flex flex-1 flex-col justify-center rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="mx-auto max-w-sm py-12 text-center">
          <h2 id="summary-heading" className="text-lg font-semibold text-slate-900">
            Waiting for valid trade levels
          </h2>
          <p className="mt-2 text-sm text-slate-600">{firstError}</p>
        </div>
      </section>
    );
  }

  const target2 = result.targets.find((t) => t.ratio === 2);
  const target3 = result.targets.find((t) => t.ratio === 3);
  const usageBarWidth = Math.min(100, Math.max(2, result.capitalUsagePercent));

  return (
    <section
      aria-labelledby="summary-heading"
      className="flex flex-1 flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-5"
    >
      {/* Header + Primary Position Readout */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="summary-heading" className="text-lg font-semibold tracking-tight text-slate-900">
            Position Summary
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{result.direction === 'long' ? 'Long (Buy)' : 'Short (Sell)'}</span>
            <span aria-hidden="true">·</span>
            <span>{result.method === 'price' ? 'Price Based' : 'SL % Based'}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 border-b border-slate-100 pb-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {result.lotSize > 1
                ? `Lots to ${result.direction === 'long' ? 'Buy' : 'Sell'}`
                : 'Position Size (Total Value)'}
            </p>
            <p
              data-testid={result.lotSize > 1 ? 'trade-lots' : 'position-value'}
              className="mt-1 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
            >
              {result.lotSize > 1
                ? result.wholeLots !== null
                  ? `${result.wholeLots} ${result.wholeLots === 1 ? 'lot' : 'lots'}`
                  : '—'
                : formatMoney(result.positionValue, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {result.lotSize > 1
                ? result.exactLots !== null
                  ? result.belowOneLot
                    ? `Exact: ${result.exactLots.toFixed(2)} lots (below 1 lot minimum)`
                    : `Exact: ${result.exactLots.toFixed(2)} lots · ${formatQuantity(result.lotQuantity ?? 0)} qty`
                  : 'Add Entry Price to compute lots'
                : `${formatPercent(result.capitalUsagePercent, 1)} of ${formatMoney(result.capital, currency)} capital`}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              {result.lotSize > 1 ? 'Position Value (Actual)' : 'Quantity / Units to Trade'}
            </p>
            <p
              data-testid={result.lotSize > 1 ? 'position-value' : 'trade-quantity'}
              className="mt-1 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
            >
              {result.lotSize > 1
                ? result.belowOneLot
                  ? '—'
                  : formatMoney(result.positionValue, currency)
                : result.quantity !== null
                  ? formatQuantity(result.quantity)
                  : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {result.lotSize > 1
                ? result.belowOneLot
                  ? result.riskPerLot !== null
                    ? `1 lot risk: ${formatMoney(result.riskPerLot, currency)} (${formatPercent(result.riskPerLotPercent ?? 0)})`
                    : 'Increase risk % or lower SL distance'
                  : `${formatPercent(result.capitalUsagePercent, 1)} of capital · Lot size ${formatQuantity(result.lotSize)}`
                : result.quantity !== null
                  ? result.wholeQuantity !== null && Math.abs(result.quantity - result.wholeQuantity) > 1e-6
                    ? `Whole shares: ${result.wholeQuantity}`
                    : 'Exact quantity for selected risk'
                  : 'Add Entry Price to compute units'}
            </p>
          </div>
        </div>
      </div>

      {/* Key Metrics Grid — Hairline separated, no nested card soup */}
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
        <div>
          <dt className="text-xs font-medium text-slate-500">
            {result.usingWholeLotsForTargets ? 'Actual Risk' : 'Max Risk Amount'}
          </dt>
          <dd
            data-testid="risk-amount"
            className="mt-1 font-mono text-lg font-semibold text-red-700 tabular-nums"
          >
            -{formatMoney(result.effectiveRiskAmount, currency)}
          </dd>
          <dd className="text-[11px] text-slate-500 tabular-nums">
            {result.usingWholeLotsForTargets
              ? `${formatPercent(result.effectiveRiskPercent)} (max ${formatMoney(result.riskAmount, currency)})`
              : `${formatPercent(result.riskPercent)} of capital`}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">
            {result.lotSize > 1 && result.riskPerLot !== null ? 'Risk per Lot' : 'SL Distance'}
          </dt>
          <dd
            data-testid="sl-distance"
            className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums"
          >
            {result.lotSize > 1 && result.riskPerLot !== null
              ? formatMoney(result.riskPerLot, currency)
              : formatPercent(result.slDistancePercent)}
          </dd>
          <dd className="text-[11px] text-slate-500 tabular-nums">
            {result.lotSize > 1 && result.riskPerLot !== null
              ? `${formatPercent(result.slDistancePercent)} SL move`
              : result.priceDiff !== null
                ? `${formatPrice(result.priceDiff, currency)} / unit`
                : 'Percentage move'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Entry Price</dt>
          <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {result.entryPrice !== null ? formatPrice(result.entryPrice, currency) : '—'}
          </dd>
          <dd className="text-[11px] text-slate-500">
            {result.entryPrice !== null ? (result.direction === 'long' ? 'Buy level' : 'Sell level') : 'Not entered'}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Stop Loss Price</dt>
          <dd
            data-testid="sl-price"
            className="mt-1 font-mono text-lg font-semibold text-red-700 tabular-nums"
          >
            {result.stopLossPrice !== null ? formatPrice(result.stopLossPrice, currency) : '—'}
          </dd>
          <dd className="text-[11px] text-slate-500">
            {result.stopLossPrice !== null ? 'Exit on loss' : 'Needs Entry Price'}
          </dd>
        </div>
      </dl>

      {/* Capital Usage Gauge + Leverage Alert */}
      <div className="border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-700">Capital Allocation</span>
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {formatPercent(result.capitalUsagePercent, 1)}
            {result.exceedsCapital ? ` (${result.leverageNeeded.toFixed(2)}×)` : ''}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              result.exceedsCapital ? 'bg-amber-600' : 'bg-slate-900'
            }`}
            style={{ width: `${usageBarWidth}%` }}
          />
        </div>
        {result.belowOneLot && result.riskPerLot !== null ? (
          <p
            role="status"
            data-testid="below-lot-warning"
            className="mt-2.5 flex items-start gap-2 text-xs font-medium text-amber-800"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              Your <span className="font-mono tabular-nums">{formatMoney(result.riskAmount, currency)}</span> risk budget allows less than 1 lot. Buying 1 lot risks{' '}
              <span className="font-mono tabular-nums">{formatMoney(result.riskPerLot, currency)}</span> (
              <span className="font-mono tabular-nums">{formatPercent(result.riskPerLotPercent ?? 0)}</span> of capital).
            </span>
          </p>
        ) : result.exceedsCapital ? (
          <p
            role="status"
            data-testid="leverage-warning"
            className="mt-2.5 flex items-start gap-2 text-xs font-medium text-amber-800"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              Position value exceeds your capital — requires{' '}
              <span className="font-mono tabular-nums">{result.leverageNeeded.toFixed(2)}×</span> leverage (or widen SL / lower risk %).
            </span>
          </p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            Fits within your available capital with no leverage required.
            Remaining buffer:{' '}
            <span className="font-mono tabular-nums text-slate-700">
              {formatMoney(Math.max(0, result.capital - result.positionValue), currency)}
            </span>
          </p>
        )}
      </div>

      {/* Visual Risk vs Reward Scale (1R Risk vs 3R Reward) */}
      {target2 && target3 && (
        <div className="border-t border-slate-100 pt-5">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">Risk-to-Reward Profile (up to 1:3)</span>
            <span className="text-slate-500">1 unit risk = 3 units target</span>
          </div>

          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`Risk 1 part (${formatMoney(result.effectiveRiskAmount, currency)}) versus 1:3 target profit 3 parts (${formatMoney(target3.profitAmount, currency)})`}
          >
            <div className="h-full w-1/4 bg-red-600" />
            <div className="h-full w-1/4 border-l-2 border-white bg-emerald-400" />
            <div className="h-full w-1/4 border-l border-white/70 bg-emerald-600" />
            <div className="h-full w-1/4 border-l border-white/70 bg-emerald-700" />
          </div>

          <div className="mt-2 grid grid-cols-4 text-[11px] font-mono tabular-nums">
            <div className="text-left">
              <div className="font-semibold text-red-700">SL (-1R)</div>
              <div className="text-slate-500">
                {result.stopLossPrice !== null ? formatPrice(result.stopLossPrice, currency) : `-${formatPercent(result.slDistancePercent, 1)}`}
              </div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-slate-700">1:1</div>
              <div className="text-slate-500">+{formatMoney(result.effectiveRiskAmount, currency)}</div>
            </div>
            <div className="text-center">
              <div className="font-semibold text-emerald-700">1:2</div>
              <div className="text-slate-500">+{formatMoney(target2.profitAmount, currency)}</div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-emerald-800">1:3</div>
              <div className="text-slate-500">+{formatMoney(target3.profitAmount, currency)}</div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
