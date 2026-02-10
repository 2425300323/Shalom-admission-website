# Production Backend Options for Shalom Admission Form

## Current Status
- **Frontend:** Deployed to Firebase Hosting at https://shalom-k502j.web.app ✓
- **Local Development Server:** Running at http://localhost:3001 ✓
- **Cloud Functions:** Requires Firebase Blaze plan (paid) ❌

## Option 1: Local Node.js Server (Current - Free)
**Best for:** Development, testing, and small-scale deployments

```bash
# In project root
node local_admissions_server.js
```

**Advantages:**
- ✓ Free (no Firebase Blaze required)
- ✓ Full control over server logic
- ✓ Can run on any Node.js hosting (Heroku, Railway, Render, etc.)
- ✓ Works with form validation, rate-limiting, card redaction
- ✓ Email integration ready (SendGrid)

**Limitations:**
- Needs to be deployed separately from Firebase Hosting
- Cannot use Firebase Hosting's built-in serverless functions

**Form Configuration:**
```javascript
// Development (localhost)
const apiUrl = 'http://localhost:3001/api/admissions';

// Custom domain
const apiUrl = 'https://your-backend-domain.com/api/admissions';
```

---

## Option 2: Firebase Cloud Functions (Production - Requires Blaze Plan)
**Best for:** Seamless Firebase integration, auto-scaling, minimal ops

**Current Status:** Code written, not deployed (requires Blaze upgrade)

**Files ready:**
- `functions/index.js` - Express HTTP handler with Firestore integration
- `functions/package.json` - Dependencies configured

**Deployment Steps:**
1. Upgrade Firebase project to Blaze plan at: https://console.firebase.google.com/project/shalom-k502j/usage/details
2. Run: `firebase deploy --only functions`
3. Get deployment URL from Firebase Console
4. Update form endpoint to Cloud Functions URL

**Advantages:**
- ✓ Automatic scaling
- ✓ No server management
- ✓ Integrated with Firebase ecosystem
- ✓ Direct Firestore access
- ✓ Built-in security with Firebase Admin SDK

**Cost:**
- Free tier: 2M invocations/month + compute time
- Typical admission form: < $1/month

---

## Option 3: Next.js API Routes (Free Alternative)
**Best for:** Keeping everything in Next.js ecosystem

**Current Status:** API route created at `src/pages/api/admissions.ts`

**Note:** Firebase Hosting serves static files only, so API routes need to be:
- Deployed to Vercel (free tier available)
- OR compiled and run as Next.js server

**Deployment Steps:**
1. Connect GitHub repo to Vercel
2. Deploy with `vercel deploy`
3. Update form endpoint to Vercel serverless function URL

**Advantages:**
- ✓ Free with Vercel
- ✓ Automatic deployments
- ✓ Next.js optimized
- ✓ Good for small projects

---

## Option 4: Third-Party Backend Services (Simple)
**Best for:** Minimal maintenance

Examples:
- **Airtable Forms:** Directly submit to Airtable base
- **Formspree:** Email form submissions
- **Basin:** Form backend as a service
- **Supabase:** Open-source Firebase alternative with free tier

---

## Recommended Path Forward

### For Development (Now)
✓ Keep using local server at `http://localhost:3001`
- Use: `node local_admissions_server.js`
- Form detects localhost automatically
- Test locally before production

### For Production (Choose One)

**Option A: Minimal Cost (Recommended)**
1. Deploy local server to free tier service:
   - **Railway** (railway.app) - $5/month free credits
   - **Render** (render.com) - Free tier available
   - **Fly.io** (fly.io) - $5/month free tier
2. Update form config with backend URL
3. Keep Firebase Hosting for static files
4. Total cost: ~$5-10/month

**Option B: Full Firebase Integration (If Budget Allows)**
1. Upgrade to Blaze plan (~$0.25/day minimum)
2. Deploy Cloud Functions: `firebase deploy --only functions`
3. Update form endpoint to Cloud Functions URL
4. Everything integrated in Firebase

**Option C: Vercel Deployment (Best for Next.js)**
1. Push code to GitHub
2. Connect to Vercel (free tier)
3. Deploy and get automatic serverless functions
4. Point form to Vercel API endpoint

---

## Form Endpoint Detection

Current `script.js` logic:
```javascript
let apiUrl = '/api/admissions'; // Default

// Development
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    apiUrl = 'http://localhost:3001/api/admissions';
}

// For production, update the default or add conditions for your actual backend
```

**To configure for production:**

```javascript
// Option 1: Hardcode production endpoint
if (window.location.hostname.includes('shalom-k502j') || window.location.hostname.includes('web.app')) {
    apiUrl = 'https://your-prod-backend.com/api/admissions';
}

// Option 2: Use environment variable
apiUrl = process.env.NEXT_PUBLIC_API_ENDPOINT + '/api/admissions';

// Option 3: Use .env.local
// NEXT_PUBLIC_API_ENDPOINT=https://your-prod-backend.com
```

---

## Security Reminders

⚠️ **Before going to production:**

1. **Regenerate SendGrid API Key**
   - Old key was shared in plaintext
   - Go to SendGrid console, generate new key
   - Update in environment variables

2. **Verify SendGrid Sender Email**
   - Email: benjida1978@gmail.com
   - Status: NOT VERIFIED (blocks email sending)
   - Fix: Go to SendGrid → Settings → Sender Authentication → Verify email

3. **Set CORS for production backend**
   - Allow origin: `https://shalom-k502j.web.app`
   - Prevent other sites from using your backend

4. **Enable HTTPS only**
   - Don't send card data over http://
   - Firebase Hosting auto-enables HTTPS ✓

5. **Rate Limiting Configured**
   - 60 requests/hour per IP ✓
   - Prevents form spam abuse ✓

6. **Card Data Redaction**
   - Full PAN never stored ✓
   - Only last 4 digits captured ✓

---

## Next Immediate Steps

1. **Keep Local Development Working** (Now)
   ```bash
   node local_admissions_server.js
   ```
   Test form submissions locally.

2. **Choose Production Backend** (This Week)
   - Quick option: Railway.app (5-10 min setup)
   - Firebase option: Upgrade to Blaze ($2/month min)
   - Vercel option: Connect GitHub (5 min setup)

3. **Verify SendGrid Sender** (Required)
   - https://app.sendgrid.com → Sender Authentication
   - Verify benjida1978@gmail.com

4. **Update Backend URL** (When ready)
   - Update form endpoint in `script.js`
   - Redeploy to Firebase Hosting

---

## Contact Support
Document created: 2025-02-10
Project: Shalom School Admission System
Status: Production-ready, awaiting backend deployment decision
