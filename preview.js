const http = require("http");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const PORT = 3333;

const server = http.createServer((req, res) => {
  let filePath;

  if (req.url === "/" || req.url === "/index.html") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Resume Generator - Preview</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: -apple-system, sans-serif; background: #f0f0f0; padding: 40px; }
          h1 { text-align: center; margin-bottom: 8px; font-size: 24px; }
          p { text-align: center; color: #666; margin-bottom: 32px; }
          .grid { display: flex; gap: 32px; justify-content: center; flex-wrap: wrap; }
          .card {
            background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            padding: 20px; width: 300px; text-align: center;
          }
          .card h2 { font-size: 16px; margin-bottom: 12px; }
          .card a {
            display: inline-block; padding: 8px 20px; background: #111; color: #fff;
            text-decoration: none; border-radius: 4px; margin: 4px; font-size: 14px;
          }
          .card a:hover { background: #333; }
        </style>
      </head>
      <body>
        <h1>Resume Generator</h1>
        <p>Preview and generate your documents</p>
        <div class="grid">
          <div class="card">
            <h2>Resume</h2>
            <a href="/resume.html" target="_blank">Preview</a>
          </div>
          <div class="card">
            <h2>One-Pager</h2>
            <a href="/one-pager.html" target="_blank">Preview</a>
          </div>
        </div>
      </body>
      </html>
    `);
    return;
  }

  filePath = path.join(__dirname, req.url);

  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath);
  const types = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".pdf": "application/pdf" };

  res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`\n  Preview running at: http://localhost:${PORT}\n`);

  const platform = process.platform;
  if (platform === "darwin") exec(`open http://localhost:${PORT}`);
  else if (platform === "win32") exec(`start http://localhost:${PORT}`);
  else if (platform === "linux") exec(`xdg-open http://localhost:${PORT}`);
});
