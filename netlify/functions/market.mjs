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
    const wanted = new Set(["NIFTY 50", "NIFTY NEXT 50", "NIFTY BANK", "NIFTY 100", "NIFTY 200", "NIFTY 500", "NIFTY MIDCAP 150", "NIFTY SMALLCAP 250", "NIFTY IT", "NIFTY PHARMA"]);
    const rows = (payload.data || []).filter((row) => wanted.has(String(row.index || "").toUpperCase())).map((row) => ({
      name: row.index,
      value: Number(row.last),
      change: Number(row.percentChange),
      pe: row.pe == null || row.pe === "-" ? null : Number(row.pe),
      pb: row.pb == null || row.pb === "-" ? null : Number(row.pb),
      date: row.timeStamp || row.timestamp || null
    }));
    return Response.json({ status: "ok", source: "NSE India", fetchedAt: new Date().toISOString(), data: rows }, { headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" } });
  } catch (error) {
    return Response.json({ status: "error", source: "NSE India", message: error.message, data: [] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
};
