# 🚀 Deployment Guide - InterviewReps

This guide will help you deploy InterviewReps for **FREE** in under 5 minutes.

## 🎯 Recommended: Netlify (Easiest)

### Method 1: Drag & Drop (No Command Line)

1. **Build your project**:
   ```bash
   npm run build
   ```

2. **Go to Netlify**:
   - Visit [app.netlify.com](https://app.netlify.com)
   - Sign up with GitHub (free)
   - Drag and drop your `dist` folder

3. **Done!** Your site is live at `your-site.netlify.app`

### Method 2: Netlify CLI

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Build the project
npm run build

# Deploy to Netlify
netlify deploy --prod --dir=dist

# Follow prompts:
# - Create & configure new site
# - Authorize with Netlify
# - Choose a site name

# Your site is now live!
```

### Method 3: Connect GitHub Repo

1. Push your code to GitHub
2. Go to [app.netlify.com/start](https://app.netlify.com/start)
3. Connect your repo
4. Set build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click "Deploy site"

**Netlify Free Tier Includes**:
- ✅ 100GB bandwidth/month
- ✅ 300 build minutes/month
- ✅ Automatic HTTPS
- ✅ Custom domain support
- ✅ Continuous deployment

---

## 🔷 Alternative: Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts and you're done!
```

**Vercel Free Tier Includes**:
- ✅ Unlimited bandwidth
- ✅ Automatic HTTPS
- ✅ Custom domains
- ✅ Automatic deployments

---

## 📘 Alternative: GitHub Pages

### Step 1: Update Configuration

Edit `vite.config.ts`:

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  base: '/interviewreps/', // Replace with your repo name
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

### Step 2: Add Deployment Script

Add to `package.json`:

```json
{
  "scripts": {
    "deploy": "npm run build && gh-pages -d dist"
  },
  "devDependencies": {
    "gh-pages": "^6.0.0"
  }
}
```

### Step 3: Deploy

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Deploy
npm run deploy
```

Your site will be live at: `https://yourusername.github.io/interviewreps/`

**GitHub Pages Free Tier**:
- ✅ 1GB storage
- ✅ 100GB bandwidth/month
- ✅ Automatic HTTPS
- ❌ No serverless functions (not needed for this app)

---

## 🎨 Alternative: Render

1. Go to [render.com](https://render.com)
2. Create a new Static Site
3. Connect your GitHub repo
4. Settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click "Create Static Site"

**Render Free Tier**:
- ✅ 100GB bandwidth/month
- ✅ Global CDN
- ✅ Automatic HTTPS
- ✅ Auto-deploy on push

---

## 🔧 Post-Deployment Checklist

### 1. Test Voice Features

- Visit your deployed site
- Try voice interview mode
- Verify microphone permissions work
- Test on mobile devices

### 2. Configure Custom Domain (Optional)

#### Netlify:
1. Go to Site settings > Domain management
2. Add custom domain
3. Update DNS records (Netlify provides instructions)

#### Vercel:
1. Go to Project settings > Domains
2. Add domain
3. Configure DNS

### 3. Enable HTTPS

All platforms enable HTTPS automatically. No action needed!

### 4. Set Up Analytics (Optional)

Add Google Analytics or Plausible to track usage:

```html
<!-- In index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=YOUR-ID"></script>
```

---

## 🔍 Troubleshooting Deployment

### Build Fails

**Error**: `Module not found`
```bash
# Solution: Install dependencies
npm install
```

**Error**: `Out of memory`
```bash
# Solution: Increase memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Voice Features Not Working After Deploy

1. Ensure site uses HTTPS (required for microphone access)
2. Test in Chrome/Edge/Safari only
3. Check browser console for errors

### 404 on Page Refresh

Add `_redirects` file in `public` folder:

```
/*    /index.html   200
```

Or for Vercel, add `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

---

## 💰 Cost Breakdown

| Platform | Cost | Best For |
|----------|------|----------|
| Netlify | FREE | Easy deployment, great for beginners |
| Vercel | FREE | Fastest global edge network |
| GitHub Pages | FREE | Simple static hosting |
| Render | FREE | Easy setup, good support |

**All options are 100% free for this project** - You only pay if you exceed free tier limits (which won't happen for typical interview practice use).

---

## 📊 Monitoring Your Deployment

### Netlify Analytics
- Free tier includes basic analytics
- Track page views and popular pages

### Vercel Analytics
- Free with all plans
- Real-time visitor data

### Self-Hosted (Free)
- Use Plausible (privacy-friendly)
- Use Umami (open source)

---

## 🚀 Quick Deploy Commands

### First Time Setup

```bash
# Clone repo
git clone <your-repo-url>
cd interviewreps

# Install dependencies
npm install

# Build
npm run build

# Deploy (choose one):
netlify deploy --prod --dir=dist
# OR
vercel --prod
# OR
npm run deploy  # For GitHub Pages
```

### Update Existing Deployment

```bash
# Pull latest changes
git pull

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

---

## ✅ Success Checklist

After deployment, verify:

- [ ] Site loads correctly
- [ ] All pages are accessible
- [ ] Voice interview starts properly
- [ ] Microphone permissions work
- [ ] Speech synthesis works
- [ ] Text interview works
- [ ] Mobile responsive design looks good
- [ ] HTTPS is enabled
- [ ] Custom domain configured (if using)

---

## 🎉 You're Live!

Congratulations! Your interview practice app is now live and helping people prepare for their dream jobs.

Share your deployment URL and help others practice!

---

**Need Help?**

- Netlify Docs: https://docs.netlify.com
- Vercel Docs: https://vercel.com/docs
- GitHub Pages: https://pages.github.com

**Remember**: All deployments are FREE for this project. No hidden costs!
