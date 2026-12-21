import { startGateway, isLoopbackPeer } from "../Tutti/gateway/gateway.mjs";
import { readFileSync } from "node:fs";
const { httpsServer, gateway, stop } = startGateway();
try {
  const read = (file) => readFileSync(new URL(file, import.meta.url));
  const types = {
    html: "text/html; charset=utf-8",
    css: "text/css",
    js: "text/javascript",
    svg: "image/svg+xml",
  };
  httpsServer.addContext("baton.local", {
    cert: read("../Tutti/tls/baton.local.pem"),
    key: read("../Tutti/tls/baton.local-key.pem"),
  });
  httpsServer.off("request", gateway.handleRequest);
  httpsServer.on("request", (req, res) => {
    const baton = /^baton\.local(:443)?$/i.test(req.headers.host || "");
    const sni = req.socket.servername === "baton.local";
    if (!baton && !sni) return gateway.handleRequest(req, res);
    if (!baton || !sni || !isLoopbackPeer(req.socket.remoteAddress))
      return res.writeHead(421).end();
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    const path = req.url.split("?")[0];
    const name = /^\/(?:[a-zA-Z0-9_-]+\.(?:js|css|svg)|index\.html)$/.test(path)
      ? path.slice(1)
      : /^\/[^.]*$/.test(path)
        ? "index.html"
        : null;
    if (!name) return res.writeHead(404).end();
    let asset;
    try {
      asset = [types[name.split(".").pop()], read("./wwwroot/" + name)];
    } catch {
      return res.writeHead(404).end();
    }
    res
      .writeHead(200, {
        "Content-Type": asset[0],
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src https:; frame-ancestors 'none'; base-uri 'self'; form-action 'none'",
      })
      .end(asset[1]);
  });
} catch (error) {
  console.error(error.message);
}
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () => {
    stop();
    process.exit();
  });
