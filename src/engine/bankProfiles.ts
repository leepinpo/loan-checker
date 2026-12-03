export const REVIEWED = "3 December 2026";
export const PIDM = "https://www.pidm.gov.my/my/finlit/manage-your-financial-commitments/what-is-debt-service-ratio";
export const BNM = "https://www.bnm.gov.my/monetary-stability/opr-decisions";
export const LTV = "https://www.bnm.gov.my/en/news-publications/all-news/deputy-governors-remarks-at-the-meeting-of-central-bank-and-monetary-authorities-of-the-organisation-of-islamic-cooperation-member-countries-malaysia-s-experience-in-macroprudential-policies-and-insights-on-financial-inclusion/";
export const TENURE = "https://www.alliancebank.com.my/Alliance/media/Documents/Financing/Conventional-Mortgage-Housing-Loan-PDS.pdf";

export const LPPSA = "LPPSA";
export const LPPSA_LIMIT = "https://www.jpph.gov.my/v3/?lang=ms&page_id=10526";
export const SPPM = "https://www.lppsa.gov.my/en/faq23";

export interface RateProfile {
  name: string;
  basis: string;
  source: string;
  rate: (amount: number) => number; // Annual percentage points, e.g. 4.10
}
const standard = "RM350,000 / 30-year benchmark";
export const banks: RateProfile[] = [
  { name: "Maybank", basis: "Indicative housing rate", rate: () => 4.10,
    source: "https://www.maybank2u.com.my/maybank2u/malaysia/en/personal/rates/blr_rates.page" },
  { name: "Alliance Bank", basis: standard, rate: () => 4.11,
    source: "https://www.alliancebank.com.my/Alliance/media/Pdf/published-standardised-base-rate-chart-15072025.pdf" },
  { name: "CIMB", basis: "Published financing-amount tier", rate: amount => amount < 200000 ? 5.20 : amount <= 350000 ? 5.10 : amount <= 500000 ? 4.90 : 4.80,
    source: "https://www.cimb.com.my/en/personal/help-support/rates-charges/interest-rates-charges/interest-rates/property-loan.html" },
  { name: "Hong Leong Bank", basis: "Conventional / 30-year benchmark", rate: () => 4.50,
    source: "https://www.hlb.com.my/en/personal-banking/help-support/product-faq/mortgage-loan-info-centre.html" },
  { name: "Public Bank", basis: "HOME Plan / 35-year PDS example", rate: () => 4.10,
    source: "https://www.pbebank.com/media/1wxbeeax/pds-home-en-bm.pdf" },
  { name: "RHB", basis: standard, rate: () => 4.50,
    source: "https://www.rhbgroup.com/-/media/Files/others/highlights/announcements/H20250710-2.pdf" },
  { name: LPPSA, basis: "Public sector / fixed rate", rate: () => 4,
    source: "https://www.malaysia.gov.my/categories/kewangan-percukaian/mengurus-pinjaman-kewangan/pembiayaan-perumahan-sektor-awam" },
];
