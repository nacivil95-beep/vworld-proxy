// 브이월드/기상청 API 전용 CORS 프록시 (Vercel Serverless Function, Seoul 리전 고정)
const ALLOWED_HOSTS = ["api.vworld.kr", "apis.data.go.kr"];

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");

  const target = req.query.url;
  if (!target) {
    res.status(400).send("Missing 'url' query parameter");
    return;
  }

  let targetUrl;
  try {
    targetUrl = new URL(target);
  } catch (e) {
    res.status(400).send("Invalid 'url' parameter: " + target);
    return;
  }

  if (!ALLOWED_HOSTS.includes(targetUrl.hostname)) {
    res.status(403).send("Host not allowed: " + targetUrl.hostname);
    return;
  }

  try {
    const upstream = await fetch(targetUrl.toString(), {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const text = await upstream.text();
    const contentType = upstream.headers.get("content-type") || "application/json; charset=utf-8";
    res.status(upstream.status);
    res.setHeader("Content-Type", contentType);
    res.send(text);
  } catch (err) {
    res.status(502).send("Upstream fetch failed: " + (err && err.message ? err.message : String(err)));
  }
};
