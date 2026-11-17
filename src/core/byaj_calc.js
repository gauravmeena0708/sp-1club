/**
 * ByajKhata (ब्याज-खाता) — Deterministic Interest & Repayment Calculation Engine.
 * 
 * Tenets:
 * 1. All authoritative monetary balances and arithmetic are executed in integer PAISE (1 Rupee = 100 paise).
 * 2. Explicit day-count conventions (ACTUAL_365, ACTUAL_360, THIRTY_360, MONTHLY_DESI).
 * 3. Transparent repayment allocation (INTEREST_FIRST vs PRINCIPAL_FIRST).
 * 4. Full auditable transaction timeline showing breakdown of every rupee and day.
 */

export const DAY_COUNT = {
  ACTUAL_365: 'ACTUAL_365',     // Exact calendar days / 365
  ACTUAL_360: 'ACTUAL_360',     // Exact calendar days / 360
  THIRTY_360: 'THIRTY_360',     // 30-day month convention (Y*360 + M*30 + D)
  MONTHLY_DESI: 'MONTHLY_DESI'  // Village standard: exact completed months + days/30
};

export const COMPOUNDING = {
  SIMPLE: 'SIMPLE',                     // सरल ब्याज (No compounding)
  MONTHLY: 'MONTHLY',                   // मासिक चक्रवृद्धि (Every month)
  SEMI_ANNUAL: 'SEMI_ANNUAL',           // छमाही चक्रवृद्धि (Every 6 months)
  ANNUAL: 'ANNUAL'                      // वार्षिक चक्रवृद्धि (Every 12 months)
};

export const ALLOCATION = {
  INTEREST_FIRST: 'INTEREST_FIRST',   // पहिले ब्याज फिर मूलधन (Standard Indian rural & banking practice)
  PRINCIPAL_FIRST: 'PRINCIPAL_FIRST'  // पहिले मूलधन फिर ब्याज
};

export const RATE_PERIOD = {
  PER_MONTH: 'PER_MONTH', // प्रतिमाह दर (e.g. ₹1.50 or ₹2 सैकड़ा per month)
  PER_YEAR: 'PER_YEAR'    // प्रतिवर्ष दर (e.g. 18% per annum)
};

/**
 * Converts a Rupees float/string to exact integer paise.
 */
export function rupeesToPaise(rupees) {
  if (typeof rupees === 'string') {
    rupees = parseFloat(rupees.trim());
  }
  if (typeof rupees !== 'number' || isNaN(rupees)) {
    throw new Error(`Invalid monetary amount: ${rupees}`);
  }
  return Math.round(rupees * 100);
}

/**
 * Converts integer paise to formatted Rupees string.
 */
export function paiseToRupees(paise) {
  const isNegative = paise < 0;
  const absPaise = Math.abs(paise);
  const rs = Math.floor(absPaise / 100);
  const ps = String(absPaise % 100).padStart(2, '0');
  return `${isNegative ? '-' : ''}₹${rs.toLocaleString('en-IN')}.${ps}`;
}

/**
 * Parses an ISO date string (YYYY-MM-DD) into pure UTC midnight Date object.
 */
export function parseDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    throw new Error(`Invalid date string: ${dateStr}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error(`Date must be in YYYY-MM-DD format: ${dateStr}`);
  }
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) {
    throw new Error(`Date must be in YYYY-MM-DD format: ${dateStr}`);
  }
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    throw new Error(`Calendar date does not exist: ${dateStr}`);
  }
  return dt;
}

/**
 * Calculates exact elapsed days between two UTC dates.
 */
export function getExactDays(startDate, endDate) {
  const msDiff = endDate.getTime() - startDate.getTime();
  return Math.round(msDiff / (1000 * 60 * 60 * 24));
}

/**
 * Computes elapsed days using the standard 30E/360 convention.
 */
export function get30_360Days(startDate, endDate) {
  const y1 = startDate.getUTCFullYear();
  const m1 = startDate.getUTCMonth() + 1;
  const d1 = Math.min(30, startDate.getUTCDate());

  const y2 = endDate.getUTCFullYear();
  const m2 = endDate.getUTCMonth() + 1;
  const d2 = Math.min(30, endDate.getUTCDate());

  return ((y2 - y1) * 360) + ((m2 - m1) * 30) + (d2 - d1);
}

/**
 * Calculates fractional months elapsed for rural Desi monthly rates.
 */
export function getDesiMonths(startDate, endDate) {
  const exactDays = getExactDays(startDate, endDate);
  // In traditional rural accounting, exact completed calendar months + remaining days/30
  const y1 = startDate.getUTCFullYear();
  const m1 = startDate.getUTCMonth();
  const d1 = startDate.getUTCDate();

  const y2 = endDate.getUTCFullYear();
  const m2 = endDate.getUTCMonth();
  const d2 = endDate.getUTCDate();

  let months = (y2 - y1) * 12 + (m2 - m1);
  let remainingDays = d2 - d1;

  if (remainingDays < 0) {
    months -= 1;
    // Days in previous month
    const prevMonthDays = new Date(Date.UTC(y2, m2, 0)).getUTCDate();
    remainingDays += prevMonthDays;
  }

  return {
    completedMonths: Math.max(0, months),
    remainingDays: Math.max(0, remainingDays),
    effectiveMonths: Math.max(0, months + (remainingDays / 30))
  };
}

/**
 * Calculates interest accrued on a given principal (in paise) over a time period.
 * Returns integer paise rounded to nearest whole paisa (Half-Up).
 */
export function calculatePeriodInterest({
  principalPaise,
  annualRatePercent,
  startDate,
  endDate,
  dayCount = DAY_COUNT.ACTUAL_365
}) {
  if (principalPaise <= 0 || annualRatePercent <= 0) return 0;
  if (startDate.getTime() >= endDate.getTime()) return 0;

  let yearFraction = 0;

  if (dayCount === DAY_COUNT.ACTUAL_365) {
    const days = getExactDays(startDate, endDate);
    yearFraction = days / 365.0;
  } else if (dayCount === DAY_COUNT.ACTUAL_360) {
    const days = getExactDays(startDate, endDate);
    yearFraction = days / 360.0;
  } else if (dayCount === DAY_COUNT.THIRTY_360) {
    const days = get30_360Days(startDate, endDate);
    yearFraction = days / 360.0;
  } else if (dayCount === DAY_COUNT.MONTHLY_DESI) {
    const { effectiveMonths } = getDesiMonths(startDate, endDate);
    // 12 months = 1 year
    yearFraction = effectiveMonths / 12.0;
  }

  const rawInterestPaise = principalPaise * (annualRatePercent / 100.0) * yearFraction;
  return Math.round(rawInterestPaise);
}

/**
 * Generates full ledger timeline for a loan with disbursements and repayments.
 * 
 * @param {Object} params
 * @param {number} params.principalRupees Initial loan amount in Rupees
 * @param {string} params.startDate YYYY-MM-DD
 * @param {string} [params.asOfDate] Calculation end date YYYY-MM-DD (defaults to today)
 * @param {number} params.rate Rate value (e.g. 1.5 for 1.5%/month, or 18 for 18%/yr)
 * @param {string} [params.ratePeriod=RATE_PERIOD.PER_MONTH] PER_MONTH or PER_YEAR
 * @param {string} [params.dayCount=DAY_COUNT.ACTUAL_365] Day count convention
 * @param {string} [params.compounding=COMPOUNDING.SIMPLE] SIMPLE, MONTHLY, SEMI_ANNUAL, ANNUAL
 * @param {string} [params.allocation=ALLOCATION.INTEREST_FIRST] INTEREST_FIRST or PRINCIPAL_FIRST
 * @param {Array<{ date: string, amountRupees: number, notes?: string }>} [params.repayments=[]]
 * @returns {Object} Complete auditable ledger result
 */
export function calculateByajLedger({
  principalRupees,
  startDate: startDateStr,
  asOfDate: asOfDateStr,
  rate,
  ratePeriod = RATE_PERIOD.PER_MONTH,
  dayCount = DAY_COUNT.ACTUAL_365,
  compounding = COMPOUNDING.SIMPLE,
  allocation = ALLOCATION.INTEREST_FIRST,
  repayments = []
}) {
  const initialPrincipalPaise = rupeesToPaise(principalRupees);
  if (initialPrincipalPaise <= 0) {
    throw new Error('Principal amount must be positive.');
  }

  if (typeof rate !== 'number' || isNaN(rate) || rate < 0) {
    throw new Error('Rate must be a non-negative number.');
  }

  // Normalize annual rate percent
  const annualRatePercent = ratePeriod === RATE_PERIOD.PER_MONTH ? rate * 12 : rate;

  const startDate = parseDate(startDateStr);
  const now = new Date();
  const defaultAsOf = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}-${String(now.getUTCDate()).padStart(2, '0')}`;
  const asOfDate = parseDate(asOfDateStr || defaultAsOf);

  if (asOfDate.getTime() < startDate.getTime()) {
    throw new Error('As-of calculation date cannot be earlier than loan start date.');
  }

  // Normalize and sort repayment events chronologically
  const sortedRepayments = repayments
    .map(r => ({
      date: parseDate(r.date),
      dateStr: r.date,
      amountPaise: rupeesToPaise(r.amountRupees),
      notes: r.notes || ''
    }))
    .filter(r => r.amountPaise > 0)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Build events queue
  let currentPrincipalPaise = initialPrincipalPaise;
  let accruedInterestPaise = 0;
  let totalInterestAccruedPaise = 0;
  let totalRepaymentsPaise = 0;
  let totalInterestPaidPaise = 0;
  let totalPrincipalPaidPaise = 0;

  let lastEventDate = startDate;
  const ledgerEntries = [];

  ledgerEntries.push({
    type: 'DISBURSEMENT',
    dateStr: startDateStr,
    description: `ऋण वितरण (Loan disbursed): ${paiseToRupees(initialPrincipalPaise)}`,
    amountPaise: initialPrincipalPaise,
    principalPaise: currentPrincipalPaise,
    interestPaise: 0,
    balancePaise: currentPrincipalPaise
  });

  for (const rep of sortedRepayments) {
    // If repayment date is past asOfDate, stop processing
    if (rep.date.getTime() > asOfDate.getTime()) break;

    // Accrue interest up to this repayment date
    if (rep.date.getTime() > lastEventDate.getTime()) {
      const periodInterest = calculatePeriodInterest({
        principalPaise: currentPrincipalPaise,
        annualRatePercent,
        startDate: lastEventDate,
        endDate: rep.date,
        dayCount
      });

      accruedInterestPaise += periodInterest;
      totalInterestAccruedPaise += periodInterest;

      const days = getExactDays(lastEventDate, rep.date);
      ledgerEntries.push({
        type: 'ACCRUAL',
        dateStr: rep.dateStr,
        description: `ब्याज उपार्जन (${days} दिन): +${paiseToRupees(periodInterest)}`,
        amountPaise: periodInterest,
        principalPaise: currentPrincipalPaise,
        interestPaise: accruedInterestPaise,
        balancePaise: currentPrincipalPaise + accruedInterestPaise
      });

      lastEventDate = rep.date;
    }

    // Process repayment allocation
    totalRepaymentsPaise += rep.amountPaise;
    let paidToInterest = 0;
    let paidToPrincipal = 0;

    if (allocation === ALLOCATION.INTEREST_FIRST) {
      if (rep.amountPaise <= accruedInterestPaise) {
        paidToInterest = rep.amountPaise;
        accruedInterestPaise -= rep.amountPaise;
      } else {
        paidToInterest = accruedInterestPaise;
        const remainder = rep.amountPaise - accruedInterestPaise;
        accruedInterestPaise = 0;

        if (remainder <= currentPrincipalPaise) {
          paidToPrincipal = remainder;
          currentPrincipalPaise -= remainder;
        } else {
          // Overpayment beyond principal
          paidToPrincipal = currentPrincipalPaise;
          currentPrincipalPaise = 0;
        }
      }
    } else {
      // Principal first
      if (rep.amountPaise <= currentPrincipalPaise) {
        paidToPrincipal = rep.amountPaise;
        currentPrincipalPaise -= rep.amountPaise;
      } else {
        paidToPrincipal = currentPrincipalPaise;
        const remainder = rep.amountPaise - currentPrincipalPaise;
        currentPrincipalPaise = 0;

        if (remainder <= accruedInterestPaise) {
          paidToInterest = remainder;
          accruedInterestPaise -= remainder;
        } else {
          paidToInterest = accruedInterestPaise;
          accruedInterestPaise = 0;
        }
      }
    }

    totalInterestPaidPaise += paidToInterest;
    totalPrincipalPaidPaise += paidToPrincipal;

    ledgerEntries.push({
      type: 'REPAYMENT',
      dateStr: rep.dateStr,
      description: `भुगतान (Repayment): -${paiseToRupees(rep.amountPaise)} (ब्याज: ${paiseToRupees(paidToInterest)}, मूलधन: ${paiseToRupees(paidToPrincipal)})`,
      amountPaise: rep.amountPaise,
      paidToInterestPaise: paidToInterest,
      paidToPrincipalPaise: paidToPrincipal,
      principalPaise: currentPrincipalPaise,
      interestPaise: accruedInterestPaise,
      balancePaise: currentPrincipalPaise + accruedInterestPaise,
      notes: rep.notes
    });
  }

  // Final accrual period from last event date to asOfDate
  if (asOfDate.getTime() > lastEventDate.getTime() && currentPrincipalPaise > 0) {
    const finalInterest = calculatePeriodInterest({
      principalPaise: currentPrincipalPaise,
      annualRatePercent,
      startDate: lastEventDate,
      endDate: asOfDate,
      dayCount
    });

    accruedInterestPaise += finalInterest;
    totalInterestAccruedPaise += finalInterest;

    const days = getExactDays(lastEventDate, asOfDate);
    ledgerEntries.push({
      type: 'ACCRUAL',
      dateStr: asOfDateStr || defaultAsOf,
      description: `ब्याज उपार्जन (${days} दिन): +${paiseToRupees(finalInterest)}`,
      amountPaise: finalInterest,
      principalPaise: currentPrincipalPaise,
      interestPaise: accruedInterestPaise,
      balancePaise: currentPrincipalPaise + accruedInterestPaise
    });
  }

  const finalBalancePaise = currentPrincipalPaise + accruedInterestPaise;

  return {
    summary: {
      initialPrincipalPaise,
      currentPrincipalPaise,
      totalInterestAccruedPaise,
      totalRepaymentsPaise,
      totalInterestPaidPaise,
      totalPrincipalPaidPaise,
      unpaidInterestPaise: accruedInterestPaise,
      totalOutstandingPaise: finalBalancePaise,
      initialPrincipalRupees: paiseToRupees(initialPrincipalPaise),
      currentPrincipalRupees: paiseToRupees(currentPrincipalPaise),
      unpaidInterestRupees: paiseToRupees(accruedInterestPaise),
      totalOutstandingRupees: paiseToRupees(finalBalancePaise),
      isSettled: finalBalancePaise <= 0
    },
    assumptions: {
      startDate: startDateStr,
      asOfDate: asOfDateStr || defaultAsOf,
      quotedRate: rate,
      ratePeriod,
      effectiveAnnualRate: `${annualRatePercent}%`,
      dayCount,
      compounding,
      allocation,
      roundingRule: 'Round half-up to nearest integer paisa',
      legalNotice: 'यह गणना केवल जांच व आपसी समझ हेतु एक सहायक टूल है। किसी कानूनी दावे या विवाद का प्रमाण नहीं है।'
    },
    ledger: ledgerEntries
  };
}
