# Frontend Vercel Deployment Guide

## Files Added/Updated for Vercel Deployment

### 1. `vercel.json` ✅
Configuration for React SPA routing:
- Rewrites all routes to `index.html` (for React Router)
- Cache headers for static assets

### 2. `.gitignore` ✅
Updated to exclude:
- `.env` files
- `.vercel` folder
- Build output

## Deployment Steps

### 1. Update Environment Variable

Create `.env.production` file (optional, or set in Vercel):
```
VITE_API_URL=https://your-backend-url.vercel.app/api
```

**Important:** Replace with your actual backend Vercel URL!

### 2. Push to GitHub
```bash
git add .
git commit -m "Add Vercel configuration for frontend"
git push origin main
```

### 3. Deploy on Vercel

#### Option A: Via Vercel Dashboard
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend` (if deploying from monorepo)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

#### Option B: Via Vercel CLI
```bash
npm i -g vercel
cd frontend
vercel
```

### 4. Add Environment Variables

In Vercel Dashboard → Project Settings → Environment Variables:

```
VITE_API_URL=https://your-backend-url.vercel.app/api
```

**Note:** Make sure to use your actual backend URL!

### 5. Redeploy
After adding environment variables, trigger a new deployment.

## Testing Deployment

### Test Frontend
1. Visit your Vercel URL: `https://your-frontend-url.vercel.app`
2. Try logging in
3. Check browser console for any API errors
4. Test all routes (should work with React Router)

### Test API Connection
Open browser console and check Network tab:
- API calls should go to your backend Vercel URL
- Check for CORS errors
- Verify authentication works

## Update Backend CORS

**Important:** Update backend environment variable:

In backend Vercel project → Settings → Environment Variables:
```
CLIENT_ORIGIN=https://your-frontend-url.vercel.app
```

Then redeploy backend.

## Common Issues & Solutions

### Issue 1: 404 on page refresh
**Solution:** ✅ Fixed - `vercel.json` rewrites handle this

### Issue 2: API calls fail (CORS)
**Solution:** 
- Update `CLIENT_ORIGIN` in backend Vercel env vars
- Redeploy backend

### Issue 3: Environment variables not working
**Solution:**
- Ensure variable starts with `VITE_`
- Redeploy after adding env vars
- Check build logs

### Issue 4: White screen / Build fails
**Solution:**
- Check build logs in Vercel
- Verify all dependencies in `package.json`
- Test build locally: `npm run build`

## Build Configuration

### package.json scripts:
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### Vite Config:
- Port: 3000 (dev only)
- Build output: `dist/`
- React plugin enabled
- Path aliases configured

## Production Checklist

- ✅ `vercel.json` configured for SPA routing
- ✅ `.gitignore` excludes `.env` and `.vercel`
- ✅ Environment variable `VITE_API_URL` set in Vercel
- ✅ Backend `CLIENT_ORIGIN` updated with frontend URL
- ✅ Build tested locally
- ✅ All routes work (React Router)
- ✅ API calls successful
- ✅ Authentication working

## Local Testing Before Deploy

```bash
# Build locally
npm run build

# Preview production build
npm run preview
```

Visit `http://localhost:4173` to test production build.

## Vercel Limits (Free Tier)

- **Bandwidth:** 100 GB/month
- **Build Time:** 6000 minutes/month
- **Deployments:** Unlimited
- **Custom Domains:** Unlimited

## Environment Variables Reference

### Development (.env)
```
VITE_API_URL=http://localhost:5000/api
```

### Production (Vercel)
```
VITE_API_URL=https://your-backend.vercel.app/api
```

## Post-Deployment

1. **Test all features:**
   - Login/Logout
   - User management
   - Shopkeeper management
   - Loan management
   - Filters and search

2. **Check mobile responsiveness:**
   - Test on different screen sizes
   - Verify touch interactions

3. **Monitor:**
   - Check Vercel Analytics
   - Monitor error logs
   - Watch API response times

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Verify environment variables
3. Test API endpoint connectivity
4. Check browser console for errors

Your frontend is now ready for Vercel deployment! 🚀

## Quick Deploy Commands

```bash
# Frontend
cd frontend
git add .
git commit -m "Ready for Vercel deployment"
git push origin main

# Then deploy via Vercel dashboard or CLI
vercel --prod
```
