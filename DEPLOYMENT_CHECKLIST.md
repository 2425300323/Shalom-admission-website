# Firebase Deployment Checklist

Complete these steps to deploy the Shalom Website to Firebase Hosting.

## Pre-Deployment

### 1. Security & Secrets
- [ ] Rotate SendGrid API key if it was exposed 
- [ ] Create new `.env` file from `.env.example`
- [ ] Set `SENDGRID_API_KEY`, `FROM_EMAIL`, `ADMIN_TOKEN`
- [ ] **Do NOT commit `.env` to version control**
- [ ] Add `.env` to `.gitignore`

### 2. Firebase Configuration
- [ ] Verify `.firebaserc` has correct project: `shalom-k502j`
- [ ] Run `firebase projects:list` to confirm access
- [ ] Run `firebase login` if needed

### 3. SendGrid Setup
- [ ] Verify sender email in SendGrid dashboard
- [ ] Test email with: `node test_sendgrid_email.js your-email@example.com`
- [ ] (Optional) Skip email if not yet configured; backend will continue working

### 4. Local Testing
- [ ] Start local server: `node local_admissions_server.js`
- [ ] Open `index.html` in browser (or serve via HTTP)
- [ ] Submit a test form
- [ ] Verify submission saved to `data/submissions.json`
- [ ] Check for email (if SendGrid configured)

---

## Deployment Option A: Static Hosting Only (Quick Start)

Use this if you want just the static form hosted on Firebase with local backend for development.

```bash
# 1. Build the public folder
mkdir -p public
cp index.html public/
cp styles.css public/
cp script.js public/

# 2. Deploy
firebase deploy --only hosting

# 3. Open live site
firebase open hosting:site
```

**Note:** This deploys the form, but the backend needs to run separately (locally or on a server).

---

## Deployment Option B: Full Cloud Functions (Recommended for Production)

Deploy both frontend and backend to Firebase for a complete serverless solution.

### Step 1: Install Cloud Functions Dependencies

```bash
cd functions
npm install
cd ..
```

### Step 2: Update Form Endpoint

Edit the form's `script.js` to point to your Cloud Function:

```javascript
// Change from:
const response = await fetch('/api/admissions', {

// To:
const response = await fetch('https://us-central1-shalom-k502j.cloudfunctions.net/submitAdmission', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});
```

Or detect environment:
```javascript
const API_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3001/api/admissions'
  : 'https://us-central1-shalom-k502j.cloudfunctions.net/submitAdmission';

const response = await fetch(API_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});
```

### Step 3: Set Environment Variables in Firebase

```bash
# Set SendGrid key
firebase functions:config:set sendgrid.key="your_api_key"
firebase functions:config:set sendgrid.from="admissions@yourdomain.com"
firebase functions:config:set app.admin_token="your_secret_token"
```

### Step 4: Deploy

```bash
firebase deploy

# Or specific targets:
firebase deploy --only functions
firebase deploy --only hosting
firebase deploy --only firestore:indexes
```

### Step 5: Verify Deployment

```bash
firebase functions:list
firebase open hosting:site
firebase functions:log
```

---

## Test Submission After Deployment

```bash
curl -X POST https://us-central1-shalom-k502j.cloudfunctions.net/submitAdmission \
  -H "Content-Type: application/json" \
  -d '{
    "studentName": "Jane Doe",
    "dateOfBirth": "2015-01-01",
    "gender": "female",
    "program": "primary",
    "parentName": "John Doe",
    "email": "parent@example.com",
    "phone": "0240000000",
    "address": "123 Main St",
    "reason": "Great school",
    "paymentMethod": "bank"
  }'
```

---

## Monitoring & Logs

```bash
# View Cloud Function logs
firebase functions:log

# View Firestore data (if using Cloud Functions)
firebase firestore:list-collections

# Check hosting stats
firebase hosting:channel:list
```

---

## Troubleshooting Deployment

### Issue: "Permission denied" on Firebase
```bash
firebase login
firebase projects:list
firebase use shalom-k502j
firebase deploy
```

### Issue: Cloud Functions timeout on email
- Check SendGrid API key is valid
- Verify sender email is authenticated
- Remove email sending temporarily: comment out email code in `functions/index.js`

### Issue: Form returns 403/404
- Verify function URL in `script.js` matches deployed function name
- Check Cloud Functions are active: `firebase functions:list`
- Run `firebase deploy --only functions`

### Issue: Submissions not showing up
- Check Firestore is enabled in your Firebase project
- Verify database rules allow writes: 
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /admissions/{document=**} {
        allow read, write: if request.auth != null || request.auth == null;
      }
    }
  }
  ```

---

## Security Best Practices

1. **Firestore Rules** - Restrict who can read submissions:
   ```
   match /admissions/{document=**} {
     allow create: if true;
     allow read: if request.auth != null && request.auth.email == 'admin@example.com';
   }
   ```

2. **API Keys** - Never hardcode in frontend code
   - Store in environment variables only
   - Rotate regularly

3. **Rate Limiting** - Consider adding Cloud Functions rate limiting

4. **HTTPS** - Firebase Hosting provides HTTPS by default

---

## Rollback

```bash
# View deployment history
firebase hosting:channels:list

# Rollback to previous version
firebase hosting:clone SITE_ID LIVE
```

---

## Next Steps

- [ ] Deploy to Firebase Hosting
- [ ] Verify form submissions work
- [ ] Set up email confirmations
- [ ] Configure admin view for submissions
- [ ] Add analytics and monitoring
- [ ] Document admissions process for school staff
