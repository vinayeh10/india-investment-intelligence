export default async (request) => {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim();
  if (query.length < 2) return Response.json({ status: "error", message: "Enter at least two characters.", data: [] }, { status: 400 });
  try {
    const response = await fetch(`https://api.mfapi.in/mf/search?q=${encodeURIComponent(query)}`, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`MFAPI returned HTTP ${response.status}`);
    const schemes = await response.json();
    const matches = (Array.isArray(schemes) ? schemes : []).slice(0, 8);
    const results = await Promise.all(matches.map(async (scheme) => {
      try {
        const navResponse = await fetch(`https://api.mfapi.in/mf/${scheme.schemeCode}/latest`, { signal: AbortSignal.timeout(10000) });
        if (!navResponse.ok) return { ...scheme, nav: null, navDate: null };
        const payload = await navResponse.json();
        const latest = payload.data?.[0];
        return { schemeCode: scheme.schemeCode, schemeName: scheme.schemeName, nav: latest ? Number(latest.nav) : null, navDate: latest?.date || null, fundHouse: payload.meta?.fund_house || null, category: payload.meta?.scheme_category || null };
      } catch { return { ...scheme, nav: null, navDate: null }; }
    }));
    const toDate = (value) => { const [day, month, year] = String(value || '').split('-').map(Number); return year && month && day ? new Date(year, month - 1, day).getTime() : 0; };\n    results.sort((a, b) => toDate(b.navDate) - toDate(a.navDate));\n    return Response.json({ status: "ok", source: "MFAPI.in (AMFI NAV data)", fetchedAt: new Date().toISOString(), data: results }, { headers: { "Cache-Control": "public, max-age=900, stale-while-revalidate=1800" } });
  } catch (error) {
    return Response.json({ status: "error", source: "MFAPI.in", message: error.message, data: [] }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
};
