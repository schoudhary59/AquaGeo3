# AQUAGEO — Official Website

**India's Premier Hydrogeology & Groundwater Consultancy**
*Ground Truth. Every Time.*

---

## 🚀 Deploy to Vercel in 5 Minutes

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Aquageo website v1"
git remote add origin https://github.com/YOUR_USERNAME/aquageo-website.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to **[vercel.com](https://vercel.com)** → Sign in with GitHub
2. Click **"New Project"** → Import your repo
3. Framework Preset: **Other** (static site, no build)
4. Root Directory: `.` (default)
5. Build Command: *(leave empty)*
6. Output Directory: `.`
7. Click **Deploy**

### Step 3 — Add your Anthropic API Key (REQUIRED for chatbot)
1. In Vercel dashboard → Your project → **Settings → Environment Variables**
2. Add a new variable:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-...` (your key from console.anthropic.com)
   - **Environment:** Production, Preview, Development ✓
3. Click **Save**
4. Go to **Deployments** → click **Redeploy** (top-right ⋯ menu)

That's it — your chatbot is now live!

> **Get an API key:** [console.anthropic.com](https://console.anthropic.com) → API Keys → Create key

---

## 💬 Update WhatsApp Number

In `js/widgets.js`, line 8:
```js
var WA_NUMBER = '919876543210';  // ← country code + number, no + or spaces
```
Example for +91 98765 43210 → `919876543210`

---

## 📁 Project Structure

```
aquageo/
├── index.html                       # Homepage
├── about.html                       # About + Team
├── contact.html                     # Contact form
├── projects.html                    # Portfolio (filterable)
├── industries.html                  # Industries served
├── insights.html                    # Blog listing
├── service-groundwater-survey.html  # Service 1
├── service-hia.html                 # Service 2 — HIA / CGWA NOC
├── service-recharge.html            # Service 3
├── service-dewatering.html          # Service 4
├── service-water-quality.html       # Service 5
├── service-gis-modelling.html       # Service 6
├── 404.html                         # Error page
│
├── api/
│   └── chat.js                      # Vercel serverless proxy (keeps API key secret)
│
├── css/
│   ├── main.css                     # Shared styles
│   ├── home.css                     # Homepage styles
│   └── widgets.css                  # Chat + WhatsApp widget styles
│
├── js/
│   ├── components.js                # Nav + footer injection
│   ├── main.js                      # Scroll, FAQ, forms, counters
│   ├── home.js                      # Testimonial carousel
│   └── widgets.js                   # Chat + WhatsApp logic
│
├── images/logo.png                  # Aquageo logo
├── sitemap.xml                      # SEO sitemap
├── robots.txt                       # Crawl rules
└── vercel.json                      # Vercel config + serverless functions
```

---

## ⚙️ Customisation Checklist

| What | Where | How |
|---|---|---|
| WhatsApp number | `js/widgets.js` line 8 | Replace `919876543210` with your number |
| Email address | `js/components.js` | Search `consult@aquageo.in` |
| Phone number | `js/components.js` | Search `1800-AQUAGEO` |
| Office addresses | `contact.html` | Update `.office` blocks |
| Team profiles | `about.html` | Update `.team-card` blocks |
| Domain canonical URLs | All HTML files | Replace `aquageo.in` with your domain |
| Sitemap domain | `sitemap.xml` | Replace `aquageo.in` |
| Form backend | `js/main.js` `leadForm` handler | Add Formspree/Netlify/custom API |

---

## 🤖 How the Chatbot Works

```
User types message
       ↓
Browser sends POST to /api/chat
       ↓
Vercel serverless function (api/chat.js)
       ↓
Calls Anthropic API with your ANTHROPIC_API_KEY (server-side, never exposed)
       ↓
Returns reply to browser
       ↓
"Aqua" displays the response
```

The API key is **never** in the frontend code — it lives only in Vercel's environment variables.

---

## 🔗 Connect a Form Backend

The contact forms show a success state but don't send data anywhere by default. Options:

**Formspree (easiest, free):**
```html
<form action="https://formspree.io/f/YOUR_ID" method="POST">
```

**Netlify Forms:**
```html
<form name="contact" netlify>
```

**Custom webhook:** Edit the `leadForm` submit handler in `js/main.js`.

---

*Pure HTML5 + CSS3 + vanilla JS. No frameworks. No build step. Upload and go.*

---

## 🤖 Chatbot & WhatsApp Setup (v3)

### How It Works
- The chatbot (Aqua) calls `/api/chat` — a **Vercel serverless function** in `api/chat.js`
- The serverless function securely calls the **Anthropic Claude API** server-side (API key never exposed to browser)
- The WhatsApp button opens `wa.me` with a pre-filled message

### Step 1 — Add Your API Key to Vercel
1. Go to your Vercel project dashboard
2. Click **Settings → Environment Variables**
3. Add: `ANTHROPIC_API_KEY` = `sk-ant-...your-key-here...`
4. Set scope: **Production** (and Preview/Development if you want)
5. Click **Save** → **Redeploy**

Get your API key at: [console.anthropic.com](https://console.anthropic.com)

### Step 2 — Set Your WhatsApp Number
In `js/widgets.js`, line 11:
```js
wa_number: '919876543210',  // ← Replace with: country code + number (no + or spaces)
```
Example: India +91 98765 43210 → `919876543210`

### Step 3 — Deploy
```bash
git add .
git commit -m "Add chatbot + WhatsApp widget"
git push
```
Vercel auto-deploys on push. The `/api/chat` route activates automatically.

### Local Testing
```bash
npm i -g vercel
vercel dev
```
Then open `http://localhost:3000` — the serverless function runs locally too.

---
