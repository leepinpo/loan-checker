# Kemaris Home Loan Readiness

A browser-only Malaysian residential mortgage planning tool for purchasers, agents and Kemaris staff. A purchaser can download a two-page PDF without entering an identity number or sending financial inputs to a server.

## Run and deploy

Use Node 22 or 24, install with `npm ci`, then use `npm run dev`. For production run `npm run build`. Serve `dist/` with any static web host. `npm run preview` serves the production build locally.

For Cloudflare Pages, connect the repository, select the approved production branch, leave the root at the repository root, set the build command to `npm run build` and output to `dist`. No Functions, database or environment secrets are required. Test a purchase and download a PDF on the assigned Pages hostname first. In Pages, associate `loanapp.kemaris.com.my` under Custom domains before replacing its conflicting Replit A record with the Pages CNAME. Preserve a copy of the old DNS value and keep Replit available until HTTPS, mobile use and PDF export pass on the custom domain. Link the subdomain from the main Kemaris site and individual project pages.

## Maintaining the figures

The dated bank source list and CIMB financing tiers live in `src/engine/bankProfiles.ts`. Verify the official documents and BNM OPR after monetary policy decisions or product revisions. Update the figures, review date and dated OPR note together. The app does not fetch live offers. Sources are linked in both the interface and PDF.

The engine uses entered net monthly income after statutory deductions and before loan repayments. DSR includes existing monthly debt payments and the proposed mortgage. Income recognition, minimum living expenses, credit bureau checks and bank-specific underwriting are left to the lender. The purchaser can request up to 100% financing. Each row displays its modelled term and margin. Bank financing is limited to 70% for a third or subsequent outstanding housing loan. A 35-year maximum term ending by age 70 is used for banks. LPPSA uses a fixed 4% reducing-balance illustration for eligible first financing. The pension scheme ends by age 90 and eligible SPPM applicants aged 30 or younger can model up to 40 years. EPF members should enter a term within their remaining eligible service. LPPSA entitlement and valuation require separate confirmation. Financed fees, insurance, valuation differences, staged disbursements and progressive interest are excluded. The deposit is the equity portion of the modelled purchase price.

The report compares all seven financiers from the same purchaser inputs. The six commercial bank rows flag individual DSR ceilings for lender confirmation. LPPSA’s published total-debt ceiling is 80% of its recognised net income, with additional eligibility tests. Calculations use unrounded monthly amounts and round only displayed values.
