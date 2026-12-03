import { jsPDF } from "jspdf";
import { Assessment, money, pct } from "./engine/simulator";
import { LPPSA_LIMIT, PIDM, REVIEWED, SPPM } from "./engine/bankProfiles";

const ink = "#14243A", gold = "#E6BD76", brass = "#805A27", slate = "#50616B";
const paper = "#FCFAF5", pale = "#E8EEE8", line = "#C9D1CF", white = "#FFFFFF";
const dateFormat = new Intl.DateTimeFormat("en-GB", { day:"numeric", month:"long", year:"numeric", timeZone:"Asia/Kuala_Lumpur" });

export function createReport(r: Assessment, date = new Date()) {
  const doc = new jsPDF({ unit:"mm", format:"a4", compress:true });
  doc.setProperties({title:"Home purchase readiness | Kemaris", author:"Kemaris Development Sdn. Bhd."});
  function rect(x:number,y:number,w:number,h:number,c:string) { doc.setFillColor(c).rect(x,y,w,h,"F"); }
  function rule(x:number,y:number,end:number,c=line) { doc.setDrawColor(c).setLineWidth(.25).line(x,y,end,y); }
  function txt(value:string,x:number,y:number,size=10,colour=ink,font="helvetica",style="normal",align:"left"|"right"="left") {
    doc.setFont(font,style).setTextColor(colour).setFontSize(size).text(value,x,y,{align});
  }
  function paragraph(value:string,x:number,y:number,w:number,size=10,colour=slate) {
    doc.setFont("helvetica","normal").setFontSize(size).setTextColor(colour);
    doc.text(doc.splitTextToSize(value,w),x,y,{lineHeightFactor:1.32});
  }
  function label(value:string,x:number,y:number,colour=slate) { txt(value.toUpperCase(),x,y,8,colour,"helvetica","bold"); }
  function footer(page:number) {
    rule(16,279,194);
    txt("KEMARIS DEVELOPMENT SDN. BHD.",16,285,8,slate,"helvetica","bold");
    txt("PRIVATE PURCHASER COPY",16,290,7,slate);
    txt("HOME FINANCING     /     0"+page+" OF 02",194,286,8,slate,"helvetica","normal","right");
  }
  function link(value:string,url:string,x:number,y:number) {
    txt(value,x,y,9,brass,"helvetica","bold");
    doc.link(x,y-4,doc.getTextWidth(value),5,{url});
  }
  function identity(value:string) {
    // Use the browser's local glyph fallback for buyer names in any script.
    const canvas=document.createElement("canvas"); canvas.width=1450; canvas.height=64;
    const ctx=canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle=white; ctx.font="500 45px system-ui, sans-serif"; ctx.textBaseline="middle";
    ctx.fillText(value,0,33,canvas.width-2);
    doc.addImage(canvas,"PNG",16,65,114,5.1);
  }
  rect(0,0,210,297,paper); rect(0,0,210,82,ink);
  // A repeating pitched roof elevation, drawn as vector linework.
  doc.setDrawColor("#6B7988").setLineWidth(.28);
  for (let n=0;n<3;n++) {
    const x=132+n*26;
    doc.line(x,53,x+13,41).line(x+13,41,x+26,53).line(x+2,53,x+13,43).line(x+13,43,x+24,53);
    doc.line(x+3,53,x+3,69).line(x+23,53,x+23,69).rect(x+7,56,12,13).line(x+13,56,x+13,69);
  }
  rule(128,69,210,"#6B7988"); rule(128,70.5,210,"#6B7988");
  label("Kemaris   /   Purchaser services",16,13,gold);
  txt("Home purchase",16,32,34,white,"times"); txt("readiness",16,47,34,white,"times","italic");
  label("Prepared for",16,62,gold);
  const name=r.input.name || "Prospective purchaser";
  if (/^[\x20-\x7E]+$/.test(name)) {
    doc.setFont("helvetica","normal").setFontSize(12);
    const w=doc.getTextWidth(name);
    txt(name,16,69,Math.min(12,12*111/Math.max(1,w)),white);
  } else identity(name);
  txt(dateFormat.format(date),16,76,9,"#C5D0DB");
  label("01   /   Purchase overview",16,94,brass);
  txt(r.monthlyRange,16,109,29,ink,"times","bold");
  txt("Estimated monthly instalment across the available illustrations",16,117,10,slate);
  rect(16,126,178,28,pale);
  label("DSR after purchase",21,136);
  txt(r.dsrRange,21,147,17,ink,"times","bold");
  label("Deposit before fees",111,136);
  txt(r.depositRange,111,147,17,ink,"times","bold");
  label("Monthly finances",16,168,brass); label("Purchase request",114,168,brass);
  const col=(rows:string[][],x:number,end:number)=>rows.forEach(([key,value],n)=>{
    const y=179+n*11;
    txt(key,x,y,9,slate);
    txt(value,end,y,10,ink,"helvetica","bold","right");
    rule(x,y+3,end);
  });
  col([["Net income",money(r.input.net)],["Existing repayments",money(r.input.debt)],["Current DSR",pct(r.currentDSR)],["Buyer age",String(r.input.age)]],16,103);
  col([["Property price",money(r.input.price)],["Requested financing",pct(r.input.margin)],["Requested amount",money(r.requestedLoan)],["Requested term",r.input.years+" years"]],114,194);
  rect(16,226,178,39,ink);
  label("After all monthly repayments",22,236,gold);
  txt(r.residualRange,22,249,21,white,"times","bold");
  txt("Net income left for household expenses under the modelled terms.",22,258,9,white);
  footer(1);

  doc.addPage(); rect(0,0,210,297,paper);rect(0,0,210,5,ink);
  label("Kemaris   /   Purchaser services",16,16,brass);
  txt("Financier comparison",16,31,29,ink,"times");
  txt("References reviewed "+REVIEWED+". Select a financier to see its published rate.",16,40,9,slate);
  rect(16,48,178,10,ink);
  label("Financier / term / margin",19,54.5,white);
  label("Rate",79,54.5,white);label("Monthly",98,54.5,white);
  label("Your DSR",124,54.5,white);label("DSR ceiling",151,54.5,white);
  r.comparisons.forEach((b,n)=>{
    const y=65+n*12;
    link(b.name,b.source,19,y);txt(b.term ? b.term+" years  /  "+b.margin+"%" : "Outside modelled term",19,y+4.5,8,slate);
    txt(b.rate.toFixed(2)+"%",89,y+1,9,ink,"helvetica","normal","right");
    txt(b.monthly === null ? "-" : money(b.monthly),116,y+1,9,ink,"helvetica","bold","right");
    txt(b.dsr === null ? "-" : pct(b.dsr),141,y+1,9,ink,"helvetica","normal","right");
    if (b.name === "LPPSA") link("80% of eligible net",LPPSA_LIMIT,151,y+1);
    else txt(b.limit,151,y+1,8,slate);
    rule(16,y+7,194);
  });
  label("How to read your DSR",16,158,brass);
  paragraph("Your DSR includes your existing debt payments and the illustrated instalment, divided by your stated net income. Lower DSR leaves more room for household spending. A single ceiling could not be verified in the six banks' public material. Ask about the threshold for your income and product.",16,166,177,10);
  label("LPPSA public-sector financing",16,193,brass);
  paragraph("The published total-debt ceiling is 80% of LPPSA-recognised net income. Separate instalment and take-home pay tests also apply. This first-financing illustration uses 4% fixed. Verify entitlement and the service-scheme term with LPPSA.",16,202,177,10);
  label("Before you apply",16,228,brass);
  paragraph("Confirm the rate, eligible amount and valuation in writing. A 100% bank illustration requires a qualifying package and its own rate. Budget separately for fees and insurance. Record salary-deducted debt once among existing repayments.",16,237,177,10);
  link("PIDM / DSR",PIDM,16,269);link("JPPH / LPPSA eligibility",LPPSA_LIMIT,71,269);link("LPPSA / youth scheme",SPPM,142,269);
  footer(2);
  return doc;
}
export async function downloadReport(r:Assessment) {
  await createReport(r).save("Kemaris-Home-Readiness.pdf",{returnPromise:true});
}
