# ScreenSafe Blur Extension 🛡️

**ScreenSafe Blur** is a privacy-focused Chrome extension that helps you instantly hide sensitive information on your screen with one click. It blurs emails, phone numbers, numeric data, and custom keywords locally in your browser.

## Features

- 🔒 **One-click Privacy Toggle**: Instantly blur/unblur screen.
- 📧 **Auto-Blur**: Automatically detects and blurs emails and phone numbers.
- 🔢 **Numeric Data**: Hides long numeric strings (potential IDs, credit cards).
- 🏷️ **Custom Keywords**: Define your own specific words to blur.
- ⚡ **Local Processing**: No data leaves your browser. Zero tracking.

## Installation

1. Clone this repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer Mode** (top right).
4. Click **Load unpacked**.
5. Select the `ScreenSafe Blur` directory from this repository.

## Usage

1. Click the extension icon in the toolbar.
2. Toggle **Privacy Mode** to ON.
3. Configure blur settings (Email, Phone, Numbers).
4. Add any custom keywords you want to hide.
5. Click on any blurred element to temporarily reveal it.

## Verification

To verify functionality, you can run the included test page:

\`\`\`bash
# Run local server
python -m http.server 8000
\`\`\`

Then visit \`http://localhost:8000/test_cases.html\`.

## License

MIT License
