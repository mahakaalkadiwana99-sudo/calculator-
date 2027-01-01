export function FormulaGuide() {
  return (
    <section
      id="formulas"
      aria-labelledby="formulas-heading"
      className="scroll-mt-20 border-t border-slate-200 pt-10 pb-4"
    >
      <h2 id="formulas-heading" className="text-base font-semibold tracking-tight text-slate-900">
        How Risk & Position Size Are Calculated
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">01. Price Method (Entry & SL)</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Risk Amount equals Capital multiplied by Risk %. Quantity equals Risk Amount divided by the price gap between Entry and Stop Loss. For F&amp;O or contracts, divide quantity by Lot Size and round down to whole lots.
          </p>
          <p className="mt-2 font-mono text-xs text-slate-500">
            Lots = floor(Qty ÷ Lot Size)
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-800">02. SL % Method</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Position Value is calculated directly from your Stop Loss percentage—no stock price required unless you also want target prices and share count.
          </p>
          <p className="mt-2 font-mono text-xs text-slate-500">
            Position = (Capital × Risk%) ÷ SL%
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-800">03. Risk-to-Reward Targets</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Every target multiplies your Max Risk Amount by the chosen ratio (1:2 gives 2× risk as profit; 1:3 gives 3× risk). Breakeven win rate shows the minimum accuracy needed to stay flat.
          </p>
          <p className="mt-2 font-mono text-xs text-slate-500">
            Profit = Risk × R · Breakeven = 1 ÷ (1 + R)
          </p>
        </div>
      </div>
    </section>
  );
}
