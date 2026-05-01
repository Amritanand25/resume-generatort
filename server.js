const express = require("express");
const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

const app = express();
const PORT = 3333;
const TEMPLATES_DIR = path.join(__dirname, "templates");
const OUTPUT_DIR = path.join(__dirname, "output");

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR);
if (!fs.existsSync(TEMPLATES_DIR)) fs.mkdirSync(TEMPLATES_DIR);

// Move HTML files to templates if they exist in root
["resume.html", "one-pager.html"].forEach((file) => {
  const src = path.join(__dirname, file);
  const dest = path.join(TEMPLATES_DIR, file);
  if (fs.existsSync(src) && !fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
  }
});

app.use("/output", express.static(OUTPUT_DIR));
app.use("/templates", express.static(TEMPLATES_DIR));

// API: List templates
app.get("/api/templates", (req, res) => {
  const files = fs.readdirSync(TEMPLATES_DIR).filter((f) => f.endsWith(".html"));
  res.json(files);
});

// API: List generated PDFs
app.get("/api/pdfs", (req, res) => {
  const files = fs.readdirSync(OUTPUT_DIR).filter((f) => f.endsWith(".pdf"));
  const pdfs = files.map((f) => ({
    name: f,
    size: (fs.statSync(path.join(OUTPUT_DIR, f)).size / 1024).toFixed(1) + " KB",
    created: fs.statSync(path.join(OUTPUT_DIR, f)).mtime.toISOString(),
  }));
  pdfs.sort((a, b) => new Date(b.created) - new Date(a.created));
  res.json(pdfs);
});

// API: Generate PDF from template
app.post("/api/generate/:template", async (req, res) => {
  const template = req.params.template;
  const htmlPath = path.join(TEMPLATES_DIR, template);

  if (!fs.existsSync(htmlPath)) {
    return res.status(404).json({ error: "Template not found" });
  }

  const timestamp = new Date().toISOString().slice(0, 10);
  const pdfName = template.replace(".html", "") + `_${timestamp}.pdf`;
  const pdfPath = path.join(OUTPUT_DIR, pdfName);

  try {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle0" });
    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    await page.close();
    await browser.close();

    res.json({ success: true, file: pdfName });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Delete PDF
app.delete("/api/pdfs/:name", (req, res) => {
  const filePath = path.join(OUTPUT_DIR, req.params.name);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Not found" });
  }
});

// UI
app.get("/", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Resume Generator</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', sans-serif; background: #f5f5f5; color: #1a1a1a; }

  .header {
    background: #111; color: #fff; padding: 20px 32px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .header h1 { font-size: 20px; font-weight: 700; }
  .header span { font-size: 13px; color: #888; }

  .container { max-width: 1100px; margin: 24px auto; padding: 0 20px; }

  .section-title {
    font-size: 14px; font-weight: 700; text-transform: uppercase;
    letter-spacing: 1px; color: #888; margin-bottom: 12px;
  }

  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 32px; }

  .card {
    background: #fff; border-radius: 8px; border: 1px solid #e5e5e5;
    padding: 20px; display: flex; justify-content: space-between; align-items: center;
  }
  .card-info h3 { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .card-info p { font-size: 12px; color: #888; }
  .card-actions { display: flex; gap: 8px; }

  .btn {
    padding: 7px 14px; border: none; border-radius: 5px; font-size: 13px;
    font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block;
  }
  .btn-dark { background: #111; color: #fff; }
  .btn-dark:hover { background: #333; }
  .btn-outline { background: #fff; color: #333; border: 1px solid #ddd; }
  .btn-outline:hover { background: #f5f5f5; }
  .btn-red { background: #fff; color: #dc2626; border: 1px solid #fecaca; }
  .btn-red:hover { background: #fef2f2; }
  .btn-green { background: #22c55e; color: #fff; }
  .btn-green:hover { background: #16a34a; }

  .btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .pdf-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 32px; }
  .pdf-item {
    background: #fff; border: 1px solid #e5e5e5; border-radius: 6px;
    padding: 12px 16px; display: flex; justify-content: space-between; align-items: center;
  }
  .pdf-meta { display: flex; gap: 16px; align-items: center; }
  .pdf-meta .name { font-size: 14px; font-weight: 600; }
  .pdf-meta .size { font-size: 12px; color: #888; }
  .pdf-meta .date { font-size: 12px; color: #aaa; }

  .empty { text-align: center; color: #aaa; padding: 32px; font-size: 14px; }

  .preview-frame {
    width: 100%; height: 80vh; border: 1px solid #e5e5e5;
    border-radius: 8px; background: #fff; margin-bottom: 32px;
  }

  .toast {
    position: fixed; bottom: 20px; right: 20px; background: #111; color: #fff;
    padding: 12px 20px; border-radius: 6px; font-size: 13px; font-weight: 500;
    display: none; z-index: 100;
  }

  @media (max-width: 700px) {
    .grid { grid-template-columns: 1fr; }
    .pdf-item { flex-direction: column; gap: 8px; align-items: flex-start; }
  }
</style>
</head>
<body>

<div class="header">
  <h1>Resume Generator</h1>
  <span>Amrit Anand</span>
</div>

<div class="container">

  <div class="section-title">Templates</div>
  <div class="grid" id="templates"></div>

  <div class="section-title">Generated PDFs</div>
  <div class="pdf-list" id="pdfs"></div>

  <div id="preview-section" style="display:none;">
    <div class="section-title">Preview</div>
    <iframe class="preview-frame" id="preview-frame"></iframe>
  </div>

</div>

<div class="toast" id="toast"></div>

<script>
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.style.display = "block";
    setTimeout(() => t.style.display = "none", 3000);
  }

  async function loadTemplates() {
    const res = await fetch("/api/templates");
    const templates = await res.json();
    const container = document.getElementById("templates");
    container.innerHTML = templates.map(t => {
      const label = t.replace(".html", "").replace(/-/g, " ").replace(/\\b\\w/g, c => c.toUpperCase());
      return '<div class="card">' +
        '<div class="card-info"><h3>' + label + '</h3><p>' + t + '</p></div>' +
        '<div class="card-actions">' +
          '<button class="btn btn-outline" onclick="preview(\\'' + t + '\\')">Preview</button>' +
          '<button class="btn btn-dark" onclick="generate(\\'' + t + '\\', this)">Generate PDF</button>' +
        '</div></div>';
    }).join("");
  }

  async function loadPDFs() {
    const res = await fetch("/api/pdfs");
    const pdfs = await res.json();
    const container = document.getElementById("pdfs");
    if (pdfs.length === 0) {
      container.innerHTML = '<div class="empty">No PDFs generated yet. Click "Generate PDF" on a template above.</div>';
      return;
    }
    container.innerHTML = pdfs.map(p => {
      const date = new Date(p.created).toLocaleString();
      return '<div class="pdf-item">' +
        '<div class="pdf-meta">' +
          '<span class="name">' + p.name + '</span>' +
          '<span class="size">' + p.size + '</span>' +
          '<span class="date">' + date + '</span>' +
        '</div>' +
        '<div class="card-actions">' +
          '<a class="btn btn-outline" href="/output/' + p.name + '" target="_blank">View</a>' +
          '<a class="btn btn-green" href="/output/' + p.name + '" download>Download</a>' +
          '<button class="btn btn-red" onclick="deletePDF(\\'' + p.name + '\\')">Delete</button>' +
        '</div></div>';
    }).join("");
  }

  function preview(template) {
    document.getElementById("preview-section").style.display = "block";
    document.getElementById("preview-frame").src = "/templates/" + template;
    document.getElementById("preview-section").scrollIntoView({ behavior: "smooth" });
  }

  async function generate(template, btn) {
    btn.disabled = true;
    btn.textContent = "Generating...";
    try {
      const res = await fetch("/api/generate/" + template, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast("Generated: " + data.file);
        loadPDFs();
      } else {
        toast("Error: " + data.error);
      }
    } catch (err) {
      toast("Error: " + err.message);
    }
    btn.disabled = false;
    btn.textContent = "Generate PDF";
  }

  async function deletePDF(name) {
    if (!confirm("Delete " + name + "?")) return;
    await fetch("/api/pdfs/" + name, { method: "DELETE" });
    toast("Deleted: " + name);
    loadPDFs();
  }

  loadTemplates();
  loadPDFs();
</script>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`\\n  Resume Generator running at: http://localhost:${PORT}\\n`);
  const platform = process.platform;
  if (platform === "darwin") exec(`open http://localhost:${PORT}`);
  else if (platform === "win32") exec(`start http://localhost:${PORT}`);
  else if (platform === "linux") exec(`xdg-open http://localhost:${PORT}`);
});
