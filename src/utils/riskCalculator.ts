export type CalcMethod = 'price' | 'percent';
export type TradeDirection = 'long' | 'short';
export type CurrencyCode = 'INR' | 'USD';

export interface CalculatorInput {
  method: CalcMethod;
  direction: TradeDirection;
  currency: CurrencyCode;
  capital: string;
  riskPercent: string;
  entryPrice: string;
  stopLossPrice: string;
  stopLossPercent: string;
  lotSize: string;
  customRatio: string;
}

export interface TargetProjection {
  ratio: number;
  label: string;
  isCustom: boolean;
  targetPrice: number | null;
  priceMovePercent: number;
  profitAmount: number;
  roiPercent: number;
  newCapital: number;
  breakevenWinRate: number;
}

export interface CalculationResult {
  valid: boolean;
  errors: Partial<
    Record<'capital' | 'riskPercent' | 'entryPrice' | 'stopLossPrice' | 'stopLossPercent' | 'lotSize', string>
  >;
  method: CalcMethod;
  direction: TradeDirection;
  capital: number;
  riskPercent: number;
  riskAmount: number;
  effectiveRiskAmount: number;
  effectiveRiskPercent: number;
  entryPrice: number | null;
  stopLossPrice: number | null;
  priceDiff: number | null;
  slDistancePercent: number;
  positionValue: number;
  quantity: number | null;
  wholeQuantity: number | null;
  lotSize: number;
  exactLots: number | null;
  wholeLots: number | null;
  lotQuantity: number | null;
  lotPositionValue: number | null;
  riskPerLot: number | null;
  riskPerLotPercent: number | null;
  belowOneLot: boolean;
  usingWholeLotsForTargets: boolean;
  capitalUsagePercent: number;
  leverageNeeded: number;
  exceedsCapital: boolean;
  targets: TargetProjection[];
  customTarget: TargetProjection | null;
}

export const STANDARD_RATIOS = [1, 1.5, 2, 3, 4, 5] as const;

export const DEFAULT_INPUTS: CalculatorInput = {
  method: 'price',
  direction: 'long',
  currency: 'INR',
  capital: '100000',
  riskPercent: '1',
  entryPrice: '500',
  stopLossPrice: '480',
  stopLossPercent: '2',
  lotSize: '1',
  customRatio: '2.5',
};

function parsePositiveInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return null;
  return num;
}

export function buildTargetProjection(params: {
  ratio: number;
  isCustom: boolean;
  direction: TradeDirection;
  capital: number;
  riskAmount: number;
  entryPrice: number | null;
  priceDiff: number | null;
  slDistancePercent: number;
}): TargetProjection {
  const { ratio, isCustom, direction, capital, riskAmount, entryPrice, priceDiff, slDistancePercent } = params;
  const profitAmount = riskAmount * ratio;
  const roiPercent = capital > 0 ? (profitAmount / capital) * 100 : 0;
  const newCapital = capital + profitAmount;
  const priceMovePercent = slDistancePercent * ratio;
  const breakevenWinRate = (1 / (1 + ratio)) * 100;

  let targetPrice: number | null = null;
  if (entryPrice !== null && entryPrice > 0) {
    const move = priceDiff !== null ? priceDiff * ratio : entryPrice * (priceMovePercent / 100);
    targetPrice = direction === 'long' ? entryPrice + move : Math.max(0, entryPrice - move);
  }

  const formattedRatio = Number.isInteger(ratio) ? String(ratio) : String(Number(ratio.toFixed(2)));

  return {
    ratio,
    label: `1:${formattedRatio}`,
    isCustom,
    targetPrice,
    priceMovePercent,
    profitAmount,
    roiPercent,
    newCapital,
    breakevenWinRate,
  };
}

export function calculateRisk(input: CalculatorInput): CalculationResult {
  const errors: CalculationResult['errors'] = {};

  const capital = parsePositiveInput(input.capital);
  const riskPercent = parsePositiveInput(input.riskPercent);
  const entryPrice = parsePositiveInput(input.entryPrice);
  const stopLossPrice = parsePositiveInput(input.stopLossPrice);
  const stopLossPercent = parsePositiveInput(input.stopLossPercent);
  const lotSizeRaw = parsePositiveInput(input.lotSize);
  const customRatioRaw = parsePositiveInput(input.customRatio);

  if (capital === null || capital <= 0) {
    errors.capital = 'Enter a main capital greater than 0.';
  }

  let resolvedLotSize = 1;
  if (input.lotSize.trim() !== '') {
    if (lotSizeRaw === null || lotSizeRaw <= 0) {
      errors.lotSize = 'Enter a lot size greater than 0.';
    } else {
      resolvedLotSize = lotSizeRaw;
    }
  }

  if (riskPercent === null || riskPercent <= 0) {
    errors.riskPercent = 'Enter a risk percentage greater than 0%.';
  } else if (riskPercent > 100) {
    errors.riskPercent = 'Risk percentage cannot exceed 100%.';
  }

  let resolvedEntry: number | null = null;
  let resolvedSlPrice: number | null = null;
  let resolvedPriceDiff: number | null = null;
  let resolvedSlPercent = 0;

  if (input.method === 'price') {
    if (entryPrice === null || entryPrice <= 0) {
      errors.entryPrice = 'Enter a valid entry price greater than 0.';
    }
    if (stopLossPrice === null || stopLossPrice <= 0) {
      errors.stopLossPrice = 'Enter a valid stop loss price greater than 0.';
    }

    if (entryPrice !== null && entryPrice > 0 && stopLossPrice !== null && stopLossPrice > 0) {
      if (input.direction === 'long' && stopLossPrice >= entryPrice) {
        errors.stopLossPrice = 'For a Long (Buy) trade, Stop Loss must be below Entry Price.';
      } else if (input.direction === 'short' && stopLossPrice <= entryPrice) {
        errors.stopLossPrice = 'For a Short (Sell) trade, Stop Loss must be above Entry Price.';
      } else {
        resolvedEntry = entryPrice;
        resolvedSlPrice = stopLossPrice;
        resolvedPriceDiff =
          input.direction === 'long' ? entryPrice - stopLossPrice : stopLossPrice - entryPrice;
        resolvedSlPercent = (resolvedPriceDiff / entryPrice) * 100;
      }
    }
  } else {
    if (stopLossPercent === null || stopLossPercent <= 0) {
      errors.stopLossPercent = 'Enter a stop loss distance greater than 0%.';
    } else if (input.direction === 'long' && stopLossPercent >= 100) {
      errors.stopLossPercent = 'Stop loss distance for a Long trade must be below 100%.';
    } else if (stopLossPercent > 1000) {
      errors.stopLossPercent = 'Enter a stop loss distance of 1000% or less.';
    } else {
      resolvedSlPercent = stopLossPercent;
    }

    if (input.entryPrice.trim() !== '') {
      if (entryPrice === null || entryPrice <= 0) {
        errors.entryPrice = 'Entry price must be greater than 0, or leave blank.';
      } else {
        resolvedEntry = entryPrice;
      }
    }

    if (resolvedEntry !== null && resolvedSlPercent > 0) {
      resolvedPriceDiff = resolvedEntry * (resolvedSlPercent / 100);
      resolvedSlPrice =
        input.direction === 'long'
          ? resolvedEntry - resolvedPriceDiff
          : resolvedEntry + resolvedPriceDiff;
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  if (hasErrors || capital === null || riskPercent === null || resolvedSlPercent <= 0) {
    return {
      valid: false,
      errors,
      method: input.method,
      direction: input.direction,
      capital: capital ?? 0,
      riskPercent: riskPercent ?? 0,
      riskAmount: 0,
      effectiveRiskAmount: 0,
      effectiveRiskPercent: 0,
      entryPrice: null,
      stopLossPrice: null,
      priceDiff: null,
      slDistancePercent: 0,
      positionValue: 0,
      quantity: null,
      wholeQuantity: null,
      lotSize: resolvedLotSize,
      exactLots: null,
      wholeLots: null,
      lotQuantity: null,
      lotPositionValue: null,
      riskPerLot: null,
      riskPerLotPercent: null,
      belowOneLot: false,
      usingWholeLotsForTargets: false,
      capitalUsagePercent: 0,
      leverageNeeded: 0,
      exceedsCapital: false,
      targets: [],
      customTarget: null,
    };
  }

  const riskAmount = capital * (riskPercent / 100);
  const rawPositionValue = riskAmount / (resolvedSlPercent / 100);

  let quantity: number | null = null;
  let wholeQuantity: number | null = null;
  let exactLots: number | null = null;
  let wholeLots: number | null = null;
  let lotQuantity: number | null = null;
  let lotPositionValue: number | null = null;
  let riskPerLot: number | null = null;
  let riskPerLotPercent: number | null = null;
  let belowOneLot = false;
  let usingWholeLotsForTargets = false;

  if (resolvedEntry !== null && resolvedPriceDiff !== null && resolvedPriceDiff > 0) {
    quantity = riskAmount / resolvedPriceDiff;
    wholeQuantity = Math.floor(quantity);
    exactLots = quantity / resolvedLotSize;
    // Handle floating point edge like 2.999999999999 -> 3
    wholeLots = Math.floor(exactLots + 1e-9);
    riskPerLot = resolvedLotSize * resolvedPriceDiff;
    riskPerLotPercent = (riskPerLot / capital) * 100;

    if (wholeLots >= 1) {
      lotQuantity = wholeLots * resolvedLotSize;
      lotPositionValue = lotQuantity * resolvedEntry;
      if (resolvedLotSize > 1) {
        usingWholeLotsForTargets = true;
      }
    } else if (resolvedLotSize > 1) {
      belowOneLot = true;
      lotQuantity = 0;
      lotPositionValue = 0;
    }
  }

  const effectiveRiskAmount =
    usingWholeLotsForTargets && lotQuantity !== null && resolvedPriceDiff !== null
      ? lotQuantity * resolvedPriceDiff
      : riskAmount;
  const effectiveRiskPercent = (effectiveRiskAmount / capital) * 100;
  const positionValue =
    usingWholeLotsForTargets && lotPositionValue !== null ? lotPositionValue : rawPositionValue;
  const capitalUsagePercent = (positionValue / capital) * 100;
  const leverageNeeded = positionValue / capital;
  const exceedsCapital = positionValue > capital + 0.0001;

  const targets = STANDARD_RATIOS.map((ratio) =>
    buildTargetProjection({
      ratio,
      isCustom: false,
      direction: input.direction,
      capital,
      riskAmount: effectiveRiskAmount,
      entryPrice: resolvedEntry,
      priceDiff: resolvedPriceDiff,
      slDistancePercent: resolvedSlPercent,
    })
  );

  let customTarget: TargetProjection | null = null;
  if (customRatioRaw !== null && customRatioRaw > 0 && customRatioRaw <= 100) {
    customTarget = buildTargetProjection({
      ratio: customRatioRaw,
      isCustom: true,
      direction: input.direction,
      capital,
      riskAmount: effectiveRiskAmount,
      entryPrice: resolvedEntry,
      priceDiff: resolvedPriceDiff,
      slDistancePercent: resolvedSlPercent,
    });
  }

  return {
    valid: true,
    errors: {},
    method: input.method,
    direction: input.direction,
    capital,
    riskPercent,
    riskAmount,
    effectiveRiskAmount,
    effectiveRiskPercent,
    entryPrice: resolvedEntry,
    stopLossPrice: resolvedSlPrice,
    priceDiff: resolvedPriceDiff,
    slDistancePercent: resolvedSlPercent,
    positionValue,
    quantity,
    wholeQuantity,
    lotSize: resolvedLotSize,
    exactLots,
    wholeLots,
    lotQuantity,
    lotPositionValue,
    riskPerLot,
    riskPerLotPercent,
    belowOneLot,
    usingWholeLotsForTargets,
    capitalUsagePercent,
    leverageNeeded,
    exceedsCapital,
    targets,
    customTarget,
  };
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return currency === 'INR' ? '₹' : '$';
}

export function formatMoney(value: number, currency: CurrencyCode): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const absVal = Math.abs(value);
  const maxDecimals = absVal >= 1000 ? 0 : absVal >= 1 ? 2 : 4;
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: absVal > 0 && absVal < 1 ? 2 : absVal % 1 !== 0 && absVal < 1000 ? 2 : 0,
    maximumFractionDigits: maxDecimals,
  }).format(absVal);
  const symbol = getCurrencySymbol(currency);
  return `${value < 0 ? '-' : ''}${symbol}${formatted}`;
}

export function formatPrice(value: number, currency: CurrencyCode): string {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const absVal = Math.abs(value);
  const maxDecimals = absVal >= 100 ? 2 : absVal >= 1 ? 3 : 6;
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  }).format(value);
  return `${getCurrencySymbol(currency)}${formatted}`;
}

export function formatQuantity(value: number): string {
  if (Math.abs(value - Math.round(value)) < 1e-9) {
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value));
  }
  const maxDecimals = value >= 100 ? 2 : value >= 1 ? 4 : 6;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatTradePlanSummary(result: CalculationResult, currency: CurrencyCode): string {
  if (!result.valid) return '';
  const dirLabel = result.direction === 'long' ? 'Long (Buy)' : 'Short (Sell)';
  const methodLabel = result.method === 'price' ? 'Price Based' : 'SL % Based';
  const lines = [
    `Trade Risk Plan (${dirLabel} · ${methodLabel})`,
    `Capital: ${formatMoney(result.capital, currency)}`,
    `Max Risk Budget: ${formatPercent(result.riskPercent)} (${formatMoney(result.riskAmount, currency)})`,
    `Stop Loss Distance: ${formatPercent(result.slDistancePercent)}`,
  ];

  if (result.entryPrice !== null) {
    lines.push(`Entry Price: ${formatPrice(result.entryPrice, currency)}`);
  }
  if (result.stopLossPrice !== null) {
    lines.push(`Stop Loss Price: ${formatPrice(result.stopLossPrice, currency)}`);
  }
  if (result.lotSize > 1 && result.wholeLots !== null) {
    const actionWord = result.direction === 'long' ? 'Buy' : 'Sell';
    lines.push(`Lot Size: ${formatQuantity(result.lotSize)} units / lot`);
    lines.push(
      `Lots to ${actionWord}: ${result.wholeLots} ${result.wholeLots === 1 ? 'lot' : 'lots'}${
        result.lotQuantity !== null && result.wholeLots >= 1 ? ` (${formatQuantity(result.lotQuantity)} qty)` : ''
      }`
    );
    if (result.riskPerLot !== null) {
      lines.push(`Risk per Lot: ${formatMoney(result.riskPerLot, currency)}`);
    }
    if (result.usingWholeLotsForTargets) {
      lines.push(
        `Actual Risk (${result.wholeLots} lots): ${formatMoney(result.effectiveRiskAmount, currency)} (${formatPercent(result.effectiveRiskPercent)})`
      );
    }
  } else if (result.quantity !== null) {
    lines.push(`Quantity: ${formatQuantity(result.quantity)}`);
  }

  lines.push(`Position Value: ${formatMoney(result.positionValue, currency)} (${formatPercent(result.capitalUsagePercent, 1)} of capital)`);
  if (result.exceedsCapital) {
    lines.push(`Leverage Needed: ${result.leverageNeeded.toFixed(2)}x`);
  }

  const keyTargets = result.targets.filter((t) => t.ratio === 2 || t.ratio === 3);
  if (result.customTarget) {
    keyTargets.push(result.customTarget);
  }
  lines.push('', 'Targets:');
  for (const t of keyTargets) {
    const pricePart = t.targetPrice !== null ? ` @ ${formatPrice(t.targetPrice, currency)}` : '';
    lines.push(`${t.label}${pricePart} -> Profit +${formatMoney(t.profitAmount, currency)} (+${formatPercent(t.roiPercent)})`);
  }
  return lines.join('\n');
}
