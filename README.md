# Warehouse

Web app for warehouse stock. Browse products, receive and issue items, and check movement history. Barcodes work with a USB scanner or with the camera on a phone.

## Run

```bash
npm install
npm run dev
```

Open `https://localhost:5173`. HTTPS is needed for the camera.

On a phone (same WiFi) use the Network URL from the terminal, e.g. `https://192.168.x.x:5173`. The first time the browser complains about the certificate - go to Advanced and continue.

## Data

SQLite at `data/warehouse.db`, created on first `npm run dev`. Phone and PC share it while the server is running.

## Pages

- **Products** - stock list, search, low stock filter
- **Receive** - scan a code and add quantity (unknown code creates a product)
- **Issue** - scan a code and take it off stock
- **History** - receipts and issues

"Scan with camera" only shows up on phones and tablets.

## Stack

React, TypeScript, Vite, React Router, Tailwind CSS, SQLite. Camera decoding: ZXing.
