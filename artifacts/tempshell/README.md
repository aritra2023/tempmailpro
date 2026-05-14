# TempShell

Temporary email inbox powered by [testmail.app](https://testmail.app).

---

## Vercel pe Deploy kaise karein

### Step 1 — GitHub pe push karo

Pehle ye folder GitHub pe upload karo. Agar pura monorepo hai to sirf `artifacts/tempshell/` folder alag repo mein daalo, ya Vercel ko root directory set karo (Step 3 mein bataya hai).

```bash
git init
git add .
git commit -m "TempShell initial commit"
git remote add origin https://github.com/YOUR_USERNAME/tempshell.git
git push -u origin main
```

---

### Step 2 — Vercel account banao

[vercel.com](https://vercel.com) pe sign up karo (GitHub se login kar sakte ho).

---

### Step 3 — New Project import karo

1. Vercel dashboard pe **"Add New → Project"** click karo
2. GitHub repo select karo
3. **Root Directory** set karo: `artifacts/tempshell` *(agar pura monorepo import kiya hai)*
4. **Framework Preset**: `Other` select karo (ya Vite auto-detect ho jayega)
5. **Build Command**: `pnpm run build:vercel`
6. **Output Directory**: `dist`

---

### Step 4 — Environment Variables add karo

Vercel project settings mein **"Environment Variables"** section mein yeh do variables add karo:

| Variable Name             | Value                          |
|--------------------------|--------------------------------|
| `VITE_TESTMAIL_API_KEY`  | *(testmail.app dashboard se)*  |
| `VITE_TESTMAIL_NAMESPACE`| `esl4f`                        |

> **Note:** `VITE_` prefix zaroori hai taaki Vite inhe browser mein expose kare.

---

### Step 5 — Deploy karo

**"Deploy"** button dabao. Vercel automatically build karega aur ek `.vercel.app` URL dega.

---

## Local Development

```bash
# Dependencies install karo
pnpm install

# Dev server chalao
PORT=3000 BASE_PATH=/ pnpm run dev

# Vercel ke liye build karo
pnpm run build:vercel
```

---

## Stack

- React + Vite + TypeScript
- Tailwind CSS v4
- [testmail.app](https://testmail.app) API — real temporary inbox

---

## testmail.app kya hai?

testmail.app ek API-based temporary email service hai. Tumhara namespace `esl4f` hai, aur har naya address format hai:

```
esl4f.{random_tag}@inbox.testmail.app
```

Inbox auto-refresh hota hai har 15 seconds mein.
