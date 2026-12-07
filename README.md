# PDF Voice Reader

A 100% client-side PDF Text-to-Speech reader built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **pdfjs-dist**, and the native **Web Speech API (`window.speechSynthesis`)**.

## Local Setup

1. Unzip the archive and enter the project directory:
   ```bash
   cd pdf-voice-reader
   ```

2. Install dependencies (automatically runs `postinstall` to copy `pdf.worker.min.mjs` into `public/`):
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

4. Verify the production build locally before deploying:
   ```bash
   npm run build
   ```

---

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: PDF Voice Reader"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/pdf-voice-reader.git
git push -u origin main
```

---

## Deploy to Vercel

### Option A: One-Click Dashboard Import (Recommended)
1. Go to https://vercel.com/new
2. Import your `pdf-voice-reader` GitHub repository.
3. Leave all build settings as default (`npm run build`) and click **Deploy**.

### Option B: Vercel CLI
```bash
npm i -g vercel
vercel --prod
```
