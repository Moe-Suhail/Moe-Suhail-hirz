// يعيد موقع الزائر التقريبي من ترويسات Vercel لحساب مواقيت الصلاة.
export const config = { runtime: "edge" };

export default function handler(request) {
  const h = request.headers;
  const num = (v) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };
  return new Response(
    JSON.stringify({
      lat: num(h.get("x-vercel-ip-latitude")),
      lng: num(h.get("x-vercel-ip-longitude")),
      country: h.get("x-vercel-ip-country") || null,
      city: h.get("x-vercel-ip-city") ? decodeURIComponent(h.get("x-vercel-ip-city")) : null
    }),
    { headers: { "content-type": "application/json", "cache-control": "private, no-store" } }
  );
}
