#!/bin/bash

# Detect Chrome path based on OS
if [[ "$OSTYPE" == "darwin"* ]]; then
  CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
  CHROME=$(which google-chrome || which google-chrome-stable || which chromium-browser || which chromium)
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]]; then
  CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
  if [ ! -f "$CHROME" ]; then
    CHROME="/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
  fi
fi

if [ -z "$CHROME" ] || [ ! -f "$CHROME" ]; then
  echo "Error: Google Chrome not found."
  echo ""
  echo "Install Chrome or set CHROME_PATH:"
  echo "  export CHROME_PATH=\"/path/to/chrome\""
  echo "  bash generate.sh"
  exit 1
fi

# Allow custom Chrome path
if [ -n "$CHROME_PATH" ]; then
  CHROME="$CHROME_PATH"
fi

DIR="$(cd "$(dirname "$0")" && pwd)"
OUTPUT_DIR="$DIR/output"

mkdir -p "$OUTPUT_DIR"

echo ""
echo "  Resume Generator"
echo "  ================"
echo ""

# Generate Resume PDF
echo "  [1/2] Resume..."
"$CHROME" --headless --disable-gpu --no-margins \
  --print-to-pdf="$OUTPUT_DIR/Amrit_Anand_Resume.pdf" \
  "file://$DIR/resume.html" 2>/dev/null

if [ $? -eq 0 ]; then
  echo "        Done -> output/Amrit_Anand_Resume.pdf"
else
  echo "        Failed!"
fi

# Generate One-Pager PDF
echo "  [2/2] One-Pager..."
"$CHROME" --headless --disable-gpu --no-margins \
  --print-to-pdf="$OUTPUT_DIR/Amrit_Anand_OnePager.pdf" \
  "file://$DIR/one-pager.html" 2>/dev/null

if [ $? -eq 0 ]; then
  echo "        Done -> output/Amrit_Anand_OnePager.pdf"
else
  echo "        Failed!"
fi

echo ""
echo "  PDFs saved in: $OUTPUT_DIR"
echo ""

# Open output folder
if [[ "$OSTYPE" == "darwin"* ]]; then
  open "$OUTPUT_DIR"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
  xdg-open "$OUTPUT_DIR" 2>/dev/null
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
  explorer "$OUTPUT_DIR" 2>/dev/null
fi
