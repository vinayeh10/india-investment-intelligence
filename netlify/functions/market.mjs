const NSE_URL = "https://www.nseindia.com/api/allIndices";

export default async () => {
  try {
    const response = await fetch(NSE_URL, {
      headers: {
        "accept": "application/json, text/plain, */*",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36",
        "referer": "https://www.nseindia.com/market-data/live-market-indices"
      },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`NSE returned HTTP ${response.status}`);
    const payload = await response.json();
    
    const rows = (payload.data || []).map((row) => ({
      name: row.index,
      family: /BANK|IT|PHARMA|AUTO|FMCG|METAL|REALTY|MEDIA|ENERGY|HEALTHCARE|OIL|FINANCIAL/i.test(row.index || "") ? "Sector" : /MIDCAP|SMALLCAP|MICROCAP/i.test(row.index || "") ? "Market cap" : /MOMENTUM|QUALITY|VALUE|LOW VOLATILITY|ALPHA|EQUAL WEIGHT/i.test(row.index || "") ? "Factor" : /DEFENCE|INDIA|PSU|HOUSING|CONSUMPTION|MANUFACTURING/i.test(row.index || "") ? "Thematic" : /NIFTY (50|100|200|500|NEXT)/i.test(row.index || "") ? "Broad market" : "Other",
      value: Number(row.last),
      change: Number(row.percentChange),
      pe: row.pe == null || row.pe === "-" ? null : Number(row.pe),
      pb: row.pb == null || row.pb === "-" ? null : Number(row.pb),
      dividendYield: row.dy == null || row.dy === "-" ? null : Number(row.dy),
      date: row.timeStamp || row.timestamp || null
    }));
    return Response.json({ status: "ok", source: "NSE India", fetchedAt: new Date().toISOString(), data: rows }, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } });
  } catch (error) {
    return Response.json({ status: "error", source: "NSE India", message: error.message, data: [] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
};
