const parseDate = (value) => { const [day, month, year] = String(value || "").split("-").map(Number); return day && month && year ? new Date(year, month - 1, day).getTime() : 0; };
const nearest = (rows, target) => rows.find((row) => parseDate(row.date) <= target) || rows[rows.length - 1];
const pct = (value) => Number.isFinite(value) ? Number((value * 100).toFixed(2)) : null;
export default async (request) => {
  const url = new URL(request.url);
  const code = (url.searchParams.get("code") || "").trim();
  if (!/^\d{4,8}$/.test(code)) return Response.json({ status: "error", message: "Provide a valid AMFI scheme code.", data: null }, { status: 400 });
  try {
    const response = await fetch(`https://api.mfapi.in/mf/${code}`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`MFAPI returned HTTP ${response.status}`);
    const payload = await response.json();
    const rows = (payload.data || []).map((x) => ({ date: x.date, nav: Number(x.nav), time: parseDate(x.date) })).filter((x) => x.time && Number.isFinite(x.nav) && x.nav > 0).sort((a,b) => b.time-a.time);
    if (!rows.length) throw new Error("No NAV history is available for this scheme.");
    const latest = rows[0], oldest = rows[rows.length-1];
    const now = latest.time;
    const valueAt = (years) => nearest(rows, new Date(now).setFullYear(new Date(now).getFullYear()-years));
    const returns = {};
    const oneYear = valueAt(1);
    returns["1Y"] = oneYear ? pct(latest.nav / oneYear.nav - 1) : null;
    for (const years of [3,5]) { const base=valueAt(years); returns[`${years}Y`] = base ? pct(Math.pow(latest.nav/base.nav,1/years)-1) : null; }
    const inceptionYears=(latest.time-oldest.time)/(365.25*24*60*60*1000);
    const sinceInceptionCagr=inceptionYears>0?pct(Math.pow(latest.nav/oldest.nav,1/inceptionYears)-1):null;
    let peak=0,maxDrawdown=0; const daily=[];
    for(let i=rows.length-1;i>=0;i--){const nav=rows[i].nav;peak=Math.max(peak,nav);maxDrawdown=Math.min(maxDrawdown,nav/peak-1);if(i<rows.length-1)daily.push(nav/rows[i+1].nav-1);}
    const mean=daily.length?daily.reduce((a,b)=>a+b,0)/daily.length:0;
    const variance=daily.length>1?daily.reduce((a,b)=>a+Math.pow(b-mean,2),0)/(daily.length-1):0;
    const volatility=daily.length>1?Math.sqrt(variance*252):null;
    return Response.json({status:"ok",source:"MFAPI.in (AMFI NAV history)",fetchedAt:new Date().toISOString(),schemeCode:Number(code),schemeName:payload.meta?.scheme_name||`Scheme ${code}`,fundHouse:payload.meta?.fund_house||null,category:payload.meta?.scheme_category||null,latestNav:latest.nav,latestDate:latest.date,firstDate:oldest.date,latestDate:latest.date,observations:rows.length,returns,sinceInceptionCagr,maxDrawdown:pct(maxDrawdown),volatility:pct(volatility)}, {headers:{"Cache-Control":"public, max-age=1800, stale-while-revalidate=3600"}});
  } catch(error) {
    return Response.json({status:"error",source:"MFAPI.in",message:error.message,data:null},{status:502,headers:{"Cache-Control":"no-store"}});
  }
};
