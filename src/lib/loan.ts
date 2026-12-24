export interface LoanCalcInput {
  principal: number; // total loan amount (in chosen currency, e.g. INR)
  annualRatePct: number; // e.g. 9.5
  tenureYears: number; // repayment tenure after moratorium, e.g. 10
  moratoriumMonths: number; // study duration + grace period, e.g. 30
  payInterestDuringMoratorium: boolean; // if true, simple interest is paid monthly; else capitalized
}

export interface AmortizationYear {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface LoanCalcResult {
  disbursedPrincipal: number;
  moratoriumSimpleInterest: number;
  effectivePrincipalAtRepayment: number;
  monthlySimpleInterestDuringMoratorium: number;
  monthlyEmi: number;
  totalRepayment: number;
  totalInterestOverall: number;
  schedule: AmortizationYear[];
}

/**
 * Computes standard education-loan EMI with optional simple-interest accrual
 * during the moratorium (study + grace) period, matching Indian bank practice.
 */
export function calculateEducationLoan(input: LoanCalcInput): LoanCalcResult {
  const principal = Math.max(0, input.principal);
  const annualRatePct = Math.max(0, input.annualRatePct);
  const tenureMonths = Math.max(1, Math.round(input.tenureYears * 12));
  const moratoriumMonths = Math.max(0, Math.round(input.moratoriumMonths));

  const monthlyRate = annualRatePct / 12 / 100;

  // Simple interest during moratorium (assumes full principal drawn for illustration;
  // UI clearly labels this as a conservative upper-bound estimate).
  const moratoriumSimpleInterest = principal * monthlyRate * moratoriumMonths;
  const monthlySimpleInterestDuringMoratorium =
    moratoriumMonths > 0 ? principal * monthlyRate : 0;

  const effectivePrincipalAtRepayment = input.payInterestDuringMoratorium
    ? principal
    : principal + moratoriumSimpleInterest;

  let monthlyEmi = 0;
  if (monthlyRate === 0) {
    monthlyEmi = effectivePrincipalAtRepayment / tenureMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (effectivePrincipalAtRepayment * monthlyRate * factor) / (factor - 1);
  }

  const totalEmiPayments = monthlyEmi * tenureMonths;
  const repaymentInterest = Math.max(0, totalEmiPayments - effectivePrincipalAtRepayment);
  const totalInterestOverall = moratoriumSimpleInterest + repaymentInterest;
  const totalRepayment =
    totalEmiPayments + (input.payInterestDuringMoratorium ? moratoriumSimpleInterest : 0);

  // Build yearly amortization schedule across repayment tenure
  const schedule: AmortizationYear[] = [];
  let balance = effectivePrincipalAtRepayment;
  const totalYears = Math.ceil(tenureMonths / 12);

  for (let y = 1; y <= totalYears; y++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    const monthsInYear = y === totalYears ? tenureMonths - (y - 1) * 12 : 12;

    for (let m = 0; m < monthsInYear; m++) {
      const interestForMonth = balance * monthlyRate;
      const principalForMonth = Math.min(balance, monthlyEmi - interestForMonth);
      yearInterest += interestForMonth;
      yearPrincipal += Math.max(0, principalForMonth);
      balance = Math.max(0, balance - Math.max(0, principalForMonth));
    }

    schedule.push({
      year: y,
      principalPaid: Math.round(yearPrincipal),
      interestPaid: Math.round(yearInterest),
      endingBalance: Math.round(balance),
    });
  }

  return {
    disbursedPrincipal: Math.round(principal),
    moratoriumSimpleInterest: Math.round(moratoriumSimpleInterest),
    effectivePrincipalAtRepayment: Math.round(effectivePrincipalAtRepayment),
    monthlySimpleInterestDuringMoratorium: Math.round(
      monthlySimpleInterestDuringMoratorium,
    ),
    monthlyEmi: Math.round(monthlyEmi),
    totalRepayment: Math.round(totalRepayment),
    totalInterestOverall: Math.round(totalInterestOverall),
    schedule,
  };
}

export interface ExchangeRatesToInr {
  USD: number;
  EUR: number;
  GBP: number;
  CAD: number;
  AUD: number;
  INR: number;
}

/**
 * Editable default assumptions (clearly labelled as indicative assumptions in UI).
 */
export const DEFAULT_EXCHANGE_RATES_TO_INR: ExchangeRatesToInr = {
  INR: 1,
  USD: 86,
  EUR: 92,
  GBP: 109,
  CAD: 62,
  AUD: 56,
};

export interface CostOfStudyInput {
  currency: keyof ExchangeRatesToInr;
  tuitionPerYear: number;
  livingPerYear: number;
  durationYears: number;
  travelAndVisaUsd: number;
  examAndAppsInr: number;
  rates: ExchangeRatesToInr;
}

export interface CostOfStudyResult {
  tuitionInr: number;
  livingInr: number;
  travelAndVisaInr: number;
  examAndAppsInr: number;
  totalInr: number;
  totalInSelectedCurrency: number;
  totalUsdApprox: number;
}

export function calculateTotalCostOfStudy(input: CostOfStudyInput): CostOfStudyResult {
  const rateToInr = input.rates[input.currency];
  const duration = Math.max(0.5, input.durationYears);

  const tuitionInr = Math.max(0, input.tuitionPerYear) * duration * rateToInr;
  const livingInr = Math.max(0, input.livingPerYear) * duration * rateToInr;
  const travelAndVisaInr = Math.max(0, input.travelAndVisaUsd) * input.rates.USD;
  const examAndAppsInr = Math.max(0, input.examAndAppsInr);
  const totalInr = tuitionInr + livingInr + travelAndVisaInr + examAndAppsInr;

  return {
    tuitionInr: Math.round(tuitionInr),
    livingInr: Math.round(livingInr),
    travelAndVisaInr: Math.round(travelAndVisaInr),
    examAndAppsInr: Math.round(examAndAppsInr),
    totalInr: Math.round(totalInr),
    totalInSelectedCurrency: rateToInr > 0 ? Math.round(totalInr / rateToInr) : 0,
    totalUsdApprox: input.rates.USD > 0 ? Math.round(totalInr / input.rates.USD) : 0,
  };
}
