import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rupeesToPaise,
  paiseToRupees,
  parseDate,
  getExactDays,
  get30_360Days,
  calculatePeriodInterest,
  calculateByajLedger,
  DAY_COUNT,
  ALLOCATION,
  RATE_PERIOD
} from '../src/core/byaj_calc.js';

test('rupeesToPaise and paiseToRupees formatting', () => {
  assert.equal(rupeesToPaise(100), 10000);
  assert.equal(rupeesToPaise(100.50), 10050);
  assert.equal(rupeesToPaise('50000'), 5000000);
  assert.equal(rupeesToPaise(0.01), 1);

  assert.equal(paiseToRupees(10000), '₹100.00');
  assert.equal(paiseToRupees(5000000), '₹50,000.00');
  assert.equal(paiseToRupees(3760500), '₹37,605.00');
  assert.equal(paiseToRupees(5), '₹0.05');
});

test('parseDate: parses valid ISO date and rejects invalid dates', () => {
  const d = parseDate('2026-02-28');
  assert.equal(d.getUTCFullYear(), 2026);
  assert.equal(d.getUTCMonth(), 1); // Feb is 1
  assert.equal(d.getUTCDate(), 28);

  // Rejects invalid date format
  assert.throws(() => parseDate('28-02-2026'), /YYYY-MM-DD/);
  // Rejects non-existent date (2026 is not a leap year)
  assert.throws(() => parseDate('2026-02-29'), /Calendar date does not exist/);
});

test('Section 4.4 Worked Example: 6-month period, interest-first allocation', () => {
  /**
   * Section 4.4 exact specification:
   * ₹50,000 at 1.5% per month.
   * After 6 months: accrues ₹4,500 interest.
   * Repayment of ₹20,000 clears ₹4,500 interest and reduces principal to ₹34,500.
   * Next 6 months: adds ₹3,105 interest.
   * Total outstanding balance: ₹37,605.
   */
  const startDate = '2025-01-01';
  const repaymentDate = '2025-07-01'; // Exactly 6 months
  const asOfDate = '2026-01-01';       // Another 6 months

  const result = calculateByajLedger({
    principalRupees: 50000,
    startDate,
    asOfDate,
    rate: 1.5,
    ratePeriod: RATE_PERIOD.PER_MONTH,
    dayCount: DAY_COUNT.MONTHLY_DESI,
    allocation: ALLOCATION.INTEREST_FIRST,
    repayments: [
      { date: repaymentDate, amountRupees: 20000, notes: 'छह माह बाद भुगतान' }
    ]
  });

  const { summary } = result;

  assert.equal(summary.initialPrincipalRupees, '₹50,000.00');
  // First period interest was 4500, cleared by 20000, leaving 34500 principal
  assert.equal(summary.currentPrincipalRupees, '₹34,500.00');
  // Second period interest is 3105
  assert.equal(summary.unpaidInterestRupees, '₹3,105.00');
  // Total balance = 34500 + 3105 = 37605
  assert.equal(summary.totalOutstandingRupees, '₹37,605.00');

  // Verify audit ledger entries
  assert.equal(result.ledger.length, 4); // Disbursement, Accrual 1, Repayment 1, Accrual 2
  assert.equal(result.ledger[0].type, 'DISBURSEMENT');
  assert.equal(result.ledger[1].type, 'ACCRUAL');
  assert.equal(result.ledger[1].amountPaise, 450000); // ₹4,500.00
  assert.equal(result.ledger[2].type, 'REPAYMENT');
  assert.equal(result.ledger[2].paidToInterestPaise, 450000);
  assert.equal(result.ledger[2].paidToPrincipalPaise, 1550000);
  assert.equal(result.ledger[3].type, 'ACCRUAL');
  assert.equal(result.ledger[3].amountPaise, 310500); // ₹3,105.00
});

test('calculateByajLedger: automatically sorts out-of-order repayments', () => {
  const result = calculateByajLedger({
    principalRupees: 10000,
    startDate: '2025-01-01',
    asOfDate: '2025-12-31',
    rate: 12,
    ratePeriod: RATE_PERIOD.PER_YEAR,
    repayments: [
      { date: '2025-08-01', amountRupees: 2000 },
      { date: '2025-03-01', amountRupees: 1000 },
      { date: '2025-05-01', amountRupees: 1500 }
    ]
  });

  // Verify repayments in ledger are in chronological order: March, May, August
  const repaymentEntries = result.ledger.filter(e => e.type === 'REPAYMENT');
  assert.equal(repaymentEntries.length, 3);
  assert.equal(repaymentEntries[0].dateStr, '2025-03-01');
  assert.equal(repaymentEntries[1].dateStr, '2025-05-01');
  assert.equal(repaymentEntries[2].dateStr, '2025-08-01');
});

test('calculateByajLedger: full settlement and overpayment handling', () => {
  const result = calculateByajLedger({
    principalRupees: 10000,
    startDate: '2025-01-01',
    asOfDate: '2025-02-01',
    rate: 1.0,
    ratePeriod: RATE_PERIOD.PER_MONTH,
    dayCount: DAY_COUNT.MONTHLY_DESI,
    repayments: [
      // 1 month interest is ₹100. Total owed = ₹10,100. Pay ₹10,500.
      { date: '2025-02-01', amountRupees: 10500 }
    ]
  });

  assert.equal(result.summary.currentPrincipalPaise, 0);
  assert.equal(result.summary.unpaidInterestPaise, 0);
  assert.equal(result.summary.totalOutstandingPaise, 0);
  assert.equal(result.summary.isSettled, true);
});

test('calculateByajLedger: zero interest rate edge case', () => {
  const result = calculateByajLedger({
    principalRupees: 25000,
    startDate: '2025-01-01',
    asOfDate: '2025-07-01',
    rate: 0,
    repayments: [
      { date: '2025-04-01', amountRupees: 10000 }
    ]
  });

  assert.equal(result.summary.totalInterestAccruedPaise, 0);
  assert.equal(result.summary.currentPrincipalPaise, 1500000); // 25,000 - 10,000 = 15,000
  assert.equal(result.summary.totalOutstandingRupees, '₹15,000.00');
});

test('calculateByajLedger: validates input parameters and throws clear errors', () => {
  assert.throws(() => {
    calculateByajLedger({ principalRupees: -500, startDate: '2025-01-01', rate: 2 });
  }, /Principal amount must be positive/);

  assert.throws(() => {
    calculateByajLedger({ principalRupees: 1000, startDate: '2025-05-01', asOfDate: '2025-01-01', rate: 2 });
  }, /cannot be earlier than loan start date/);
});
