import {
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  type CalculationResult,
  type CurrencyCode,
  type TargetProjection,
} from '../utils/riskCalculator';

interface TargetsTableProps {
  result: CalculationResult;
  currency: CurrencyCode;
  customRatio: string;
  onCustomRatioChange: (value: string) => void;
}

export function TargetsTable({
  result,
  currency,
  customRatio,
  onCustomRatioChange,
}: TargetsTableProps) {
  const allTargets: TargetProjection[] = result.valid
    ? [
        ...result.targets,
        ...(result.customTarget &&
        !result.targets.some((t) => Math.abs(t.ratio - result.customTarget!.ratio) < 1e-6)
          ? [result.customTarget]
          : []),
      ].sort((a, b) => a.ratio - b.ratio)
    : [];

  const rr2 = result.targets.find((t) => t.ratio === 2);
  const rr3 = result.targets.find((t) => t.ratio === 3);

  return (
    <section
      id="targets"
      aria-labelledby="targets-heading"
      className="scroll-mt-20 rounded-xl border border-slate-200 bg-white"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="targets-heading" className="text-lg font-semibold tracking-tight text-slate-900">
            Profit Targets (Risk : Reward)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {result.valid && result.usingWholeLotsForTargets && result.wholeLots !== null
              ? `Based on ${result.wholeLots} ${result.wholeLots === 1 ? 'lot' : 'lots'} (${formatQuantity(result.lotQuantity ?? 0)} qty · ${formatMoney(result.effectiveRiskAmount, currency)} actual risk).`
              : result.valid && result.belowOneLot
                ? `Theoretical targets for ${formatMoney(result.riskAmount, currency)} max risk (risk budget is below 1 lot).`
                : 'Projected target price, profit, and account growth across standard and custom ratios.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="custom-rr-input" className="text-xs font-medium text-slate-600 whitespace-nowrap">
            Custom R:R
          </label>
          <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10">
            <span className="select-none pl-3 font-mono text-sm text-slate-500">1 :</span>
            <input
              id="custom-rr-input"
              type="number"
              inputMode="decimal"
              min="0.1"
              max="100"
              step="0.1"
              value={customRatio}
              onChange={(e) => onCustomRatioChange(e.target.value)}
              placeholder="2.5"
              className="h-9 w-20 bg-transparent pl-1 pr-3 font-mono text-sm font-medium text-slate-900 tabular-nums focus:outline-none"
            />
          </div>
        </div>
      </div>

      {!result.valid ? (
        <div className="px-6 py-12 text-center text-sm text-slate-500">
          Enter valid trade details above to view 1:2, 1:3, and custom profit targets.
        </div>
      ) : (
        <>
          {/* Quick 1:2 and 1:3 highlight strip */}
          {rr2 && rr3 && (
            <div className="grid grid-cols-1 divide-y divide-slate-100 border-b border-slate-200 bg-slate-50/70 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="flex items-baseline justify-between gap-4 px-6 py-4">
                <div>
                  <p className="text-xs font-medium text-slate-600">
                    1:2 Target Profit
                    {rr2.targetPrice !== null && (
                      <span className="ml-2 font-mono text-slate-500 tabular-nums">
                        @ {formatPrice(rr2.targetPrice, currency)}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    ROI +{formatPercent(rr2.roiPercent)} · Needs {rr2.breakevenWinRate.toFixed(1)}% win rate
                  </p>
                </div>
                <p
                  data-testid="highlight-rr2-profit"
                  className="font-mono text-xl font-semibold text-emerald-700 tabular-nums"
                >
                  +{formatMoney(rr2.profitAmount, currency)}
                </p>
              </div>

              <div className="flex items-baseline justify-between gap-4 px-6 py-4">
                <div>
                  <p className="text-xs font-medium text-slate-600">
                    1:3 Target Profit
                    {rr3.targetPrice !== null && (
                      <span className="ml-2 font-mono text-slate-500 tabular-nums">
                        @ {formatPrice(rr3.targetPrice, currency)}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                    ROI +{formatPercent(rr3.roiPercent)} · Needs {rr3.breakevenWinRate.toFixed(1)}% win rate
                  </p>
                </div>
                <p
                  data-testid="highlight-rr3-profit"
                  className="font-mono text-xl font-semibold text-emerald-700 tabular-nums"
                >
                  +{formatMoney(rr3.profitAmount, currency)}
                </p>
              </div>
            </div>
          )}

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th scope="col" className="px-6 py-3">Risk : Reward</th>
                  <th scope="col" className="px-4 py-3 text-right">Target Price</th>
                  <th scope="col" className="px-4 py-3 text-right">Price Move</th>
                  <th scope="col" className="px-4 py-3 text-right">Potential Profit</th>
                  <th scope="col" className="px-4 py-3 text-right">Account ROI</th>
                  <th scope="col" className="px-4 py-3 text-right">New Capital</th>
                  <th scope="col" className="px-6 py-3 text-right">Breakeven Win %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allTargets.map((target) => {
                  const isFeatured = target.ratio === 2 || target.ratio === 3;
                  const moveSign = result.direction === 'long' ? '+' : '-';
                  return (
                    <tr
                      key={`${target.label}-${target.isCustom ? 'custom' : 'std'}`}
                      data-testid={`target-row-${target.label}`}
                      className={`transition-colors hover:bg-slate-50 ${
                        target.isCustom ? 'bg-slate-50/80' : isFeatured ? 'bg-emerald-50/35' : ''
                      }`}
                    >
                      <td className="px-6 py-3.5 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        <span>{target.label}</span>
                        {target.isCustom && (
                          <span className="ml-2 font-sans text-xs font-normal text-slate-500">
                            · Custom
                          </span>
                        )}
                        {!target.isCustom && isFeatured && (
                          <span className="ml-2 font-sans text-xs font-normal text-emerald-700">
                            · Popular
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-900 tabular-nums whitespace-nowrap">
                        {target.targetPrice !== null ? formatPrice(target.targetPrice, currency) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {moveSign}{formatPercent(target.priceMovePercent)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-emerald-700 tabular-nums whitespace-nowrap">
                        +{formatMoney(target.profitAmount, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-emerald-700 tabular-nums whitespace-nowrap">
                        +{formatPercent(target.roiPercent)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                        {formatMoney(target.newCapital, currency)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {target.breakevenWinRate.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (zero horizontal scroll at 390px) */}
          <div className="divide-y divide-slate-100 md:hidden">
            {allTargets.map((target) => {
              const isFeatured = target.ratio === 2 || target.ratio === 3;
              const moveSign = result.direction === 'long' ? '+' : '-';
              return (
                <div
                  key={`${target.label}-${target.isCustom ? 'custom' : 'std'}-m`}
                  className={`px-4 py-4 ${
                    target.isCustom ? 'bg-slate-50/80' : isFeatured ? 'bg-emerald-50/35' : ''
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      <span>{target.label}</span>
                      {target.isCustom && (
                        <span className="ml-1.5 font-sans text-xs font-normal text-slate-500">· Custom</span>
                      )}
                      {!target.isCustom && isFeatured && (
                        <span className="ml-1.5 font-sans text-xs font-normal text-emerald-700">· Popular</span>
                      )}
                    </div>
                    <div className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
                      +{formatMoney(target.profitAmount, currency)}
                    </div>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-mono tabular-nums">
                    {target.targetPrice !== null && (
                      <span>Target: {formatPrice(target.targetPrice, currency)}</span>
                    )}
                    <span>Move: {moveSign}{formatPercent(target.priceMovePercent)}</span>
                    <span>ROI: +{formatPercent(target.roiPercent)}</span>
                    <span>Win: {target.breakevenWinRate.toFixed(1)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
