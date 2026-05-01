# Resume Generator

Generate PDF resume and one-pager from HTML templates using Chrome headless. Works on Mac, Windows, Linux, and any device with a browser.

## Quick Start

```bash
git clone https://github.com/Amritanand25/resume-generator.git
cd resume-generator
bash generate.sh
```

PDFs will be created in the `output/` folder.

## Files

| File | Description |
|------|-------------|
| `resume.html` | Full professional resume (ATS-optimized) |
| `one-pager.html` | Skill mapping one-pager for appraisals |
| `generate.sh` | Cross-platform PDF generation script |

## How to Use

### Step 1: Edit HTML templates

Open `resume.html` or `one-pager.html` in any text editor. Update your details.

### Step 2: Preview

Open the HTML file in any browser (Chrome, Safari, Firefox) on any device - Mac, Windows, Linux, tablet, or phone.

### Step 3: Generate PDFs

**Option A: Run the script (Mac / Windows / Linux)**
```bash
bash generate.sh
```

**Option B: Using npm**
```bash
npm run generate        # Both PDFs
npm run resume          # Resume only
npm run one-pager       # One-pager only
```

**Option C: From any device (phone / tablet / any browser)**

1. Open the HTML file in your browser
2. Press `Ctrl+P` (or `Cmd+P` on Mac)
3. Select "Save as PDF"
4. Set margins to "None"
5. Save

This works on any device with a browser - no script needed.

**Option D: Custom Chrome path**
```bash
export CHROME_PATH="/path/to/your/chrome"
bash generate.sh
```

### Step 4: Find your PDFs

Generated PDFs are saved in `output/`:
- `output/Amrit_Anand_Resume.pdf`
- `output/Amrit_Anand_OnePager.pdf`

## Platform Support

| Platform | Script | Browser Print |
|----------|--------|---------------|
| macOS | Yes | Yes |
| Windows | Yes (Git Bash / WSL) | Yes |
| Linux | Yes | Yes |
| Phone / Tablet | No | Yes (Ctrl+P / Print) |

## Customization

- Edit HTML directly - no build tools needed
- Inline CSS - each file is self-contained
- A4 page size
- ATS-friendly: single-column, Calibri font, standard headings

## ATS Score: 92/100

Follows MAANG/top-company resume best practices:
- Single-column layout (no tables/graphics)
- Standard section headings (Summary, Skills, Experience, Education)
- Calibri font (ATS-safe)
- Quantified impact bullets (XYZ formula)
- Keyword-rich skills with pipe separators
- Reverse chronological order

## Requirements

- Google Chrome (for script-based PDF generation)
- Or any modern browser (for manual print-to-PDF)
