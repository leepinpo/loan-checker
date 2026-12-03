import { FormEvent, useRef, useState } from "react";
import { banks, BNM, LPPSA_LIMIT, SPPM, LTV, PIDM, REVIEWED, TENURE } from "../engine/bankProfiles";
import { assess, Assessment, money, pct } from "../engine/simulator";

function Amount({name, title, hint, required = false, min = 0}: {name: string; title: string; hint?: string; required?: boolean; min?: number}) {
  return <label>{title}<span className="number"><span>RM</span><input name={name} type="number" inputMode="decimal" min={min} max="99999999" step=".01" required={required} placeholder={required ? "Enter amount" : "0"} /></span>{hint && <small>{hint}</small>}</label>;
}
function Sources() {
  return <details className="sources"><summary>Rates and calculation assumptions</summary>
    <p>Lender publications reviewed {REVIEWED}. OPR was 2.75% on 5 November 2026. Confirm the current offer with the financier. Each bank sets its own credit criteria.</p>
    <ul>{banks.map(b => <li key={b.name}><a href={b.source} target="_blank" rel="noreferrer">{b.name}</a> · {b.basis}</li>)}</ul>
    <p>We use net income after statutory deductions and count monthly bank and non-bank debts. A lower ratio leaves more income available after debt payments. Bank illustrations use a maximum 35 years, ending by age 70, and caps the financing assumption at 70% if two or more housing loans are already outstanding. LPPSA is illustrated for eligible public servants taking their first LPPSA financing. Pension-scheme illustrations end by age 90. EPF members should enter the remaining eligible service term. Eligible applicants aged 30 or below can model up to 40 years under SPPM.</p>
    <div className="refs">{[[PIDM,"PIDM · DSR"],[BNM,"BNM · OPR"],[LTV,"BNM · housing margins"],[TENURE,"Alliance · tenure"],[SPPM,"LPPSA · SPPM"],[LPPSA_LIMIT,"JPPH · LPPSA affordability"]].map(([url,label]) => <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>)}</div>
  </details>;
}
function Results({r}: {r: Assessment}) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function download() {
    setBusy(true); setError("");
    try { const {downloadReport} = await import("../report"); await downloadReport(r); }
    catch { setError("The PDF could not be prepared. Please try again."); }
    finally { setBusy(false); }
  }
  return <section className="result" aria-labelledby="result-title">
    <div className="result-head"><div><div className="kicker">Your assessment</div><h2 id="result-title">Financing comparison</h2></div><button type="button" disabled={busy} onClick={download}>{busy ? "Preparing PDF…" : "Download report ↓"}</button></div>
    <div className="metrics">{[["Monthly instalment",r.monthlyRange],["DSR with financing",r.dsrRange],["Deposit before fees",r.depositRange]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
    <p>Your current DSR is <b>{pct(r.currentDSR)}</b>. After existing debts and the new instalment, <b>{r.residualRange}</b> of your monthly income remains for living expenses.</p>
    <div className="table-wrap"><table><thead><tr><th>Financier / rate source</th><th>Rate</th><th>Term / margin</th><th>Monthly</th><th>Your DSR</th><th>DSR ceiling</th></tr></thead>
    <tbody>{r.comparisons.map(row=><tr key={row.name}>
      <td><a href={row.source} target="_blank" rel="noreferrer">{row.name}</a><small>{row.basis}</small></td><td>{row.rate.toFixed(2)}%</td>
      <td>{row.term ? row.term+" yrs / "+row.margin+"%" : "Outside modelled term"}</td><td>{row.monthly === null ? "—" : money(row.monthly)}</td>
      <td>{row.dsr === null ? "—" : pct(row.dsr)}</td><td>{row.limit}</td>
    </tr>)}</tbody></table></div>
    <p><b>Reading the ceiling.</b> A lower DSR leaves more room for repayments. A single, product-wide ceiling could not be verified for the six banks. Ask the financier for the limit applicable to the purchaser. LPPSA’s 80% total-debt ceiling uses its own definition of net income. Its instalment and take-home pay checks also apply. <a href={LPPSA_LIMIT} target="_blank" rel="noreferrer">LPPSA affordability criteria</a></p>
    <p className="note">Each row prices the illustrated margin using a published reference rate. At 100%, a bank would need a qualifying full-financing package with its own rate and approval terms. LPPSA is for eligible public servants. Confirm the margin, valuation, applicable term, fees and insurance before applying.</p>
    {error && <p role="alert">{error}</p>}
  </section>;
}
export default function LoanForm() {
  const [debts,setDebts] = useState<number[]>([0]);
  const nextId = useRef(1);
  const [result,setResult] = useState<Assessment | null>(null);
  const [error,setError] = useState("");
  const output = useRef<HTMLDivElement>(null);
  function clear() { setResult(null); setError(""); }
  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const num = (key:string) => Number(data.get(key));
    try {
      const r = assess({ name: String(data.get("buyer")).trim(), net:num("net"),
        debt: data.getAll("debt").reduce<number>((sum,n)=>sum+Number(n),0), price:num("price"), margin:num("margin"),
        age:num("age"), years:num("years"), existingHomes:num("homes") });
      setResult(r); setError(""); requestAnimationFrame(()=>output.current?.focus());
    } catch (e) { setError(e instanceof Error ? e.message : "Check the figures entered."); }
  }
  return <><header><div className="wrap mast"><a className="brand" href="https://kemaris.com.my">KEMARIS</a><span>Purchaser services</span></div></header>
    <main className="wrap"><section className="intro"><div className="kicker">Home financing · Malaysia</div><h1>Home loan readiness</h1><p>See how a home fits your income, compare lender rates and take a personalised report to your next appointment.</p></section>
    <div className="work"><form onSubmit={calculate} onChange={clear} onReset={()=>{clear();setDebts([0]);}}>
      <section><h2>Your finances</h2><div className="fields">
        <label>Buyer name <em>optional</em><input name="buyer" maxLength={60} placeholder="Name on the report" autoComplete="off" /></label>
        <label>Age in years<input type="number" name="age" min={18} max={100} step={1} required placeholder="e.g. 30" /></label>
        <Amount name="net" title="Net monthly income" required min={0.01} hint="Use income after EPF, SOCSO, EIS and tax, before loan deductions. Include salary-deducted loans under repayments below."/>
      </div><h3>Existing monthly repayments</h3><p className="hint">Include car loans, cards, PTPTN, instalment plans and any housing loans, including payments deducted from salary.</p>
      {debts.map((id,n)=><div key={id} className="debt"><label>Commitment {n+1}<input aria-label={'Commitment '+(n+1)+' description'} placeholder="e.g. Car loan" maxLength={40} /></label><Amount name="debt" title="Monthly payment"/><button className="plain" type="button" aria-label={'Remove commitment '+(n+1)} onClick={()=>{clear();setDebts(debts.filter(k=>k!==id));}}>Remove</button></div>)}
      <button type="button" className="textbutton" onClick={()=>{setDebts([...debts,nextId.current++]);}}>+ Add commitment</button></section>
      <section><h2>Your purchase</h2><div className="fields">
        <Amount name="price" title="Property purchase price" required min={1}/>
        <label>Requested financing<select name="margin" defaultValue="90">{[100,90,85,80,75,70,60,50].map(n=><option key={n} value={n}>{n}% of price</option>)}</select><small>100% is a request. The approved amount depends on the product and valuation.</small></label>
        <label>Requested term (years)<input name="years" type="number" min={1} max={40} defaultValue={35} required /><small>Bank illustrations use up to 35 years. Eligible LPPSA first-financing applicants aged 30 or below may request up to 40. EPF members should enter a term within their remaining service.</small></label>
        <label>Outstanding housing loans<select name="homes"><option value="0">None</option><option value="1">One</option><option value="2">Two or more</option></select></label>
      </div>
      <p className="hint">Your entries stay in this browser. The report compares all seven financiers.</p>
      {error && <p role="alert">{error}</p>}<div className="buttons"><button>Calculate readiness →</button><button type="reset" className="plain">Clear form</button></div></section></form>
    <aside><div className="sideband"></div><div className="kicker">Purchaser report</div><h2>What can I afford?</h2><p>Take three figures into your discussion with the bank.</p><dl><dt>Monthly instalment</dt><dd>The repayment on the amount you plan to borrow.</dd><dt>Debt-service ratio</dt><dd>The share of take-home pay going towards all repayments.</dd><dt>Cash deposit</dt><dd>Your share of the price before fees and insurance.</dd></dl><small>Calculations stay in this browser. No MyKad number or credit bureau login is needed.</small></aside></div>
    <div ref={output} tabIndex={-1}>{result && <Results r={result}/>}</div><Sources/>
    </main><footer className="wrap">Kemaris Development Sdn. Bhd. <span>Home loan readiness</span></footer></>;
}
