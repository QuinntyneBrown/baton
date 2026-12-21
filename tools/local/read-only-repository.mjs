import { createServer } from "node:https";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { tmpdir, homedir } from "node:os";
import { once } from "node:events";

// Only Git discovery and upload-pack (the read side of clone) are served.
export async function repository() {
  const tls = homedir() + "/Library/Application Support/Tutti/tls/tutti.local";
  const root = mkdtempSync(tmpdir() + "/baton-repo-");
  const server = createServer(
    { key: readFileSync(tls + "-key.pem"), cert: readFileSync(tls + ".pem") },
    (req, res) => {
      if (!(
        (req.method === "GET" &&
          req.url === "/check.git/info/refs?service=git-upload-pack") ||
        (req.method === "POST" && req.url === "/check.git/git-upload-pack")
      ))
        return res.writeHead(404).end();
      const [path, query = ""] = req.url.split("?");
      const git = spawn("git", ["http-backend"], {
        env: {
          PATH: process.env.PATH,
          GIT_PROJECT_ROOT: root,
          GIT_HTTP_EXPORT_ALL: "1",
          PATH_INFO: path,
          QUERY_STRING: query,
          REQUEST_METHOD: req.method,
          CONTENT_TYPE: req.headers["content-type"] ?? "",
          CONTENT_LENGTH: req.headers["content-length"] ?? "0",
          REMOTE_ADDR: "127.0.0.1",
        },
      });
      req.pipe(git.stdin);
      git.stdin.on("error", () => {});
      let buffer = Buffer.alloc(0);
      git.stdout.on("data", (data) => {
        if (res.headersSent) return res.write(data);
        buffer = Buffer.concat([buffer, data]);
        const end = buffer.indexOf("\r\n\r\n");
        if (end < 0) return;
        for (const line of buffer.subarray(0, end).toString().split("\r\n")) {
          const split = line.indexOf(":");
          res.setHeader(line.slice(0, split), line.slice(split + 1).trim());
        }
        res.write(buffer.subarray(end + 4));
      });
      git.on("close", (code) => {
        if (code && !res.headersSent) res.writeHead(500);
        res.end();
      });
    },
  );
  const close = () => {
    server.close();
    server.closeAllConnections();
    rmSync(root, { recursive: true, force: true });
  };
  try {
    const git = (...args) =>
      execFileSync("git", args, { cwd: root, stdio: "pipe" });
    git("init", "-b", "main", "check.git");
    git(
      "-C",
      "check.git",
      "-c",
      "user.name=Baton",
      "-c",
      "user.email=baton@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "-c",
      "core.hooksPath=/dev/null",
      "commit",
      "--allow-empty",
      "-m",
      "Baton checkout",
    );
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    return {
      url: "https://tutti.local:" + server.address().port + "/check.git",
      close,
    };
  } catch (error) {
    close();
    throw error;
  }
}
