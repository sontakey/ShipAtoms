export const dynamic = "force-dynamic";
const restricted = new Set(
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB UK CH".split(
    " ",
  ),
);
export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country")?.toUpperCase();
  return Response.json(
    {
      consentRequired:
        !country || !/^[A-Z]{2}$/.test(country) || restricted.has(country),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
