const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

const OUTPUT_DIR = path.join(__dirname, "output");
const args = process.argv.slice(2);

const tasks = [];
if (args.includes("--resume")) {
  tasks.push({ name: "Resume", html: "resume.html", pdf: "Amrit_Anand_Resume.pdf" });
} else if (args.includes("--one-pager")) {
  tasks.push({ name: "One-Pager", html: "one-pager.html", pdf: "Amrit_Anand_OnePager.pdf" });
} else {
  tasks.push({ name: "Resume", html: "resume.html", pdf: "Amrit_Anand_Resume.pdf" });
  tasks.push({ name: "One-Pager", html: "one-pager.html", pdf: "Amrit_Anand_OnePager.pdf" });
}

async function generate() {
  if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR);

  console.log("\n  Resume Generator");
  console.log("  ================\n");

  const browser = await puppeteer.launch({ headless: "new" });

  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const htmlPath = path.join(__dirname, task.html);
    const pdfPath = path.join(OUTPUT_DIR, task.pdf);

    console.log(`  [${i + 1}/${tasks.length}] ${task.name}...`);

    const page = await browser.newPage();
    await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle0" });

    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    await page.close();
    console.log(`        Done -> output/${task.pdf}`);
  }

  await browser.close();

  console.log(`\n  PDFs saved in: ${OUTPUT_DIR}\n`);

  // Open output folder
  const platform = process.platform;
  if (platform === "darwin") exec(`open "${OUTPUT_DIR}"`);
  else if (platform === "win32") exec(`explorer "${OUTPUT_DIR}"`);
  else if (platform === "linux") exec(`xdg-open "${OUTPUT_DIR}"`);
}

generate().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
