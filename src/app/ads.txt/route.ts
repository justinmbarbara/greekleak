// Serves /ads.txt for AdSense once a publisher id is configured. 404 until then.
export function GET() {
  const pub = process.env.ADSENSE_PUBLISHER_ID; // e.g. pub-1234567890123456
  if (!pub || !/^pub-\d{10,20}$/.test(pub)) return new Response("Not found", { status: 404 });
  return new Response(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`, { headers: { "content-type": "text/plain" } });
}
