import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRisk,
  DEFAULT_INPUTS,
  formatMoney,
  formatTradePlanSummary,
  type CalculatorInput,
} from './riskCalculator';

test('Method 1 Long: calculates exact risk, quantity, position value, and R:R targets', () => {
  const result = calculateRisk(DEFAULT_INPUTS);
  assert.equal(result.valid, true);
  assert.equal(result.riskAmount, 1000);
  assert.equal(result.priceDiff, 20);
  assert.equal(result.slDistancePercent, 4);
  assert.equal(result.quantity, 50);
  assert.equal(result.wholeQuantity, 50);
  assert.equal(result.positionValue, 25000);
  assert.equal(result.capitalUsagePercent, 25);
  assert.equal(result.exceedsCapital, false);

  const rr2 = result.targets.find((t) => t.ratio === 2);
  const rr3 = result.targets.find((t) => t.ratio === 3);
  assert.ok(rr2);
  assert.ok(rr3);
  assert.equal(rr2.targetPrice, 540);
  assert.equal(rr2.profitAmount, 2000);
  assert.equal(rr2.roiPercent, 2);
  assert.equal(rr2.newCapital, 102000);
  assert.equal(rr3.targetPrice, 560);
  assert.equal(rr3.profitAmount, 3000);
  assert.equal(rr3.roiPercent, 3);
  assert.equal(rr3.breakevenWinRate, 25);
});

test('Method 1 Short: computes downside targets correctly', () => {
  const input: CalculatorInput = {
    ...DEFAULT_INPUTS,
    direction: 'short',
    entryPrice: '500',
    stopLossPrice: '520',
  };
  const result = calculateRisk(input);
  assert.equal(result.valid, true);
  assert.equal(result.priceDiff, 20);
  assert.equal(result.quantity, 50);

  const rr2 = result.targets.find((t) => t.ratio === 2);
  const rr3 = result.targets.find((t) => t.ratio === 3);
  assert.equal(rr2?.targetPrice, 460);
  assert.equal(rr3?.targetPrice, 440);
});

test('Method 1 validation: rejects stop loss on wrong side of entry', () => {
  const longBad = calculateRisk({
    ...DEFAULT_INPUTS,
    direction: 'long',
    entryPrice: '500',
    stopLossPrice: '520',
  });
  assert.equal(longBad.valid, false);
  assert.ok(longBad.errors.stopLossPrice);

  const shortBad = calculateRisk({
    ...DEFAULT_INPUTS,
    direction: 'short',
    entryPrice: '500',
    stopLossPrice: '480',
  });
  assert.equal(shortBad.valid, false);
  assert.ok(shortBad.errors.stopLossPrice);
});

test('Method 2 Percentage Based with Entry price', () => {
  const input: CalculatorInput = {
    ...DEFAULT_INPUTS,
    method: 'percent',
    capital: '100000',
    riskPercent: '1',
    stopLossPercent: '2',
    entryPrice: '1000',
  };
  const result = calculateRisk(input);
  assert.equal(result.valid, true);
  assert.equal(result.riskAmount, 1000);
  assert.equal(result.positionValue, 50000);
  assert.equal(result.quantity, 50);
  assert.equal(result.stopLossPrice, 980);
  assert.equal(result.capitalUsagePercent, 50);
  assert.equal(result.exceedsCapital, false);

  const rr2 = result.targets.find((t) => t.ratio === 2);
  assert.equal(rr2?.targetPrice, 1040);
  assert.equal(rr2?.profitAmount, 2000);
});

test('Method 2 Percentage Based without Entry price still computes position & R:R profit', () => {
  const input: CalculatorInput = {
    ...DEFAULT_INPUTS,
    method: 'percent',
    capital: '100000',
    riskPercent: '2',
    stopLossPercent: '1',
    entryPrice: '',
  };
  const result = calculateRisk(input);
  assert.equal(result.valid, true);
  assert.equal(result.riskAmount, 2000);
  assert.equal(result.positionValue, 200000);
  assert.equal(result.quantity, null);
  assert.equal(result.stopLossPrice, null);
  assert.equal(result.exceedsCapital, true);
  assert.equal(result.leverageNeeded, 2);

  const rr3 = result.targets.find((t) => t.ratio === 3);
  assert.equal(rr3?.targetPrice, null);
  assert.equal(rr3?.profitAmount, 6000);
  assert.equal(rr3?.roiPercent, 6);
});

test('Custom R:R ratio and invalid capital/risk edge cases', () => {
  const custom = calculateRisk({ ...DEFAULT_INPUTS, customRatio: '2.5' });
  assert.equal(custom.valid, true);
  assert.equal(custom.customTarget?.label, '1:2.5');
  assert.equal(custom.customTarget?.profitAmount, 2500);
  assert.equal(custom.customTarget?.targetPrice, 550);

  const zeroCap = calculateRisk({ ...DEFAULT_INPUTS, capital: '0' });
  assert.equal(zeroCap.valid, false);
  assert.ok(zeroCap.errors.capital);

  const badRisk = calculateRisk({ ...DEFAULT_INPUTS, riskPercent: '120' });
  assert.equal(badRisk.valid, false);
  assert.ok(badRisk.errors.riskPercent);

  const sl100Long = calculateRisk({
    ...DEFAULT_INPUTS,
    method: 'percent',
    direction: 'long',
    stopLossPercent: '100',
  });
  assert.equal(sl100Long.valid, false);
  assert.ok(sl100Long.errors.stopLossPercent);
});

test('Currency formatting and plan summary output', () => {
  assert.equal(formatMoney(100000, 'INR'), '₹1,00,000');
  assert.equal(formatMoney(100000, 'USD'), '$100,000');

  const summary = formatTradePlanSummary(calculateRisk(DEFAULT_INPUTS), 'INR');
  assert.match(summary, /1:2 @ ₹540\.00 -> Profit \+₹2,000/);
  assert.match(summary, /1:3 @ ₹560\.00 -> Profit \+₹3,000/);
});

test('Lot size calculation: Method 1 computes whole lots, actual risk, and lot-adjusted targets', () => {
  const result = calculateRisk({
    ...DEFAULT_INPUTS,
    lotSize: '15',
  });
  assert.equal(result.valid, true);
  assert.equal(result.lotSize, 15);
  assert.equal(result.wholeLots, 3);
  assert.equal(result.lotQuantity, 45);
  assert.equal(result.riskPerLot, 300);
  assert.equal(result.usingWholeLotsForTargets, true);
  assert.equal(result.effectiveRiskAmount, 900);
  assert.equal(result.positionValue, 22500);
  assert.equal(result.belowOneLot, false);

  const rr2 = result.targets.find((t) => t.ratio === 2);
  const rr3 = result.targets.find((t) => t.ratio === 3);
  assert.equal(rr2?.profitAmount, 1800);
  assert.equal(rr3?.profitAmount, 2700);

  const summary = formatTradePlanSummary(result, 'INR');
  assert.match(summary, /Lots to Buy: 3 lots \(45 qty\)/);
  assert.match(summary, /1:2 @ ₹540\.00 -> Profit \+₹1,800/);
});

test('Lot size calculation: flags when risk budget is below 1 lot', () => {
  const result = calculateRisk({
    ...DEFAULT_INPUTS,
    lotSize: '75',
  });
  assert.equal(result.valid, true);
  assert.equal(result.wholeLots, 0);
  assert.equal(result.belowOneLot, true);
  assert.equal(result.riskPerLot, 1500);
  assert.equal(result.usingWholeLotsForTargets, false);
  assert.equal(result.effectiveRiskAmount, 1000);
});

test('Lot size calculation: Method 2 with Entry price and invalid lot size validation', () => {
  const m2 = calculateRisk({
    ...DEFAULT_INPUTS,
    method: 'percent',
    entryPrice: '1000',
    stopLossPercent: '2',
    lotSize: '25',
  });
  assert.equal(m2.valid, true);
  assert.equal(m2.quantity, 50);
  assert.equal(m2.wholeLots, 2);
  assert.equal(m2.riskPerLot, 500);
  assert.equal(m2.effectiveRiskAmount, 1000);

  const badLot = calculateRisk({
    ...DEFAULT_INPUTS,
    lotSize: '0',
  });
  assert.equal(badLot.valid, false);
  assert.ok(badLot.errors.lotSize);
});

