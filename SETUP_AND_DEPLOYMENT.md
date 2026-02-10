# Shalom Website — Setup & Deployment Guide

## Project Overview

The Shalom Website is a school admissions platform with:
- Static HTML/CSS/JS frontend (admission form, school info)
- Backend API for form submissions (`POST /api/admissions`)
- Optional email confirmations via SendGrid
- Firebase Hosting deployment ready

---

## Local Development

### Prerequisites
- Node.js 16+ (or run the included `local_admissions_server.js`)
- Firebase CLI (already installed)

### Start Local Server

```bash
# Terminal 1: Run the local admissions backend
node local_admissions_server.js
# Server listens on http://localhost:3001
```

### Access the Form

Open in browser:
- **Static form**: Open [index.html](index.html) directly in your browser
- Or serve via simple HTTP server:
  ```bash
  python -m http.server 8000
  # Then visit http://localhost:8000
  ```

The form will POST submissions to `http://localhost:3001/api/admissions` by editing the form's JavaScript endpoint.

---

## Email Confirmations (Optional)

### Setup SendGrid

1. **Create SendGrid account** (free tier available)
   - https://sendgrid.com/

2. **Add Sender Identity** (verify a sender email)
   - https://app.sendgrid.com/settings/sender_auth
   - Follow verification steps

3. **Get API Key**
   - https://app.sendgrid.com/settings/api_keys
   - Create a new API key with "Mail Send" access

4. **Set Environment Variables**
   ```bash
   # PowerShell
   $env:SENDGRID_API_KEY = "your_api_key"
   $env:FROM_EMAIL = "verified-sender@yourdomain.com"
   
   # Or Linux/Mac (Bash)
   export SENDGRID_API_KEY="your_api_key"
   export FROM_EMAIL="verified-sender@yourdomain.com"
   ```

5. **Restart the local server**
   ```bash
   node local_admissions_server.js
   ```

6. **Test email sending** (optional)
   ```bash
   node test_sendgrid_email.js your-test-email@example.com
   ```

Once configured, submissions will trigger confirmation emails automatically.

---

## API Endpoint Reference

### POST /api/admissions

**Request:**
```json
{
  "studentName": "John Doe",
  "dateOfBirth": "2015-01-01",
  "gender": "male",
  "program": "primary",
  "studentId": "optional",
  "parentName": "Jane Doe",
  "email": "parent@example.com",
  "phone": "0240000000",
  "address": "123 Main St",
  "previousSchool": "Previous School Name",
  "reason": "Why applying...",
  "paymentMethod": "bank",
  "mtnNumber": "",
  "cardNumber": ""
}
```

**Response (Success):**
```json
{
  "success": true,
  "id": "1770741940640"
}
```

**Response (Error):**
```json
{
  "error": "Missing required fields"
}
```

### GET /api/submissions (Admin-Only)

Retrieve all submissions (requires authentication).

```bash
# From localhost (auto-authenticated)
curl http://localhost:3001/api/submissions

# From remote (requires X-Admin-Token header)
curl -H "X-Admin-Token: your_secret_token" http://your-server/api/submissions
```

**Environment Variable:**
```bash
export ADMIN_TOKEN="your_secret_token"
```

---

## Firebase Deployment

### Option 1: Static Hosting (Recommended for quick start)

1. **Build public folder** (copy static assets)
   ```bash
   # The project root index.html will be served as the main page
   firebase deploy --only hosting
   ```

2. **Verify deployment**
   ```bash
   firebase open hosting:site
   ```

### Option 2: Cloud Functions (For backend)

To deploy the submission API to Firebase Cloud Functions:

1. **Create functions directory structure**
   ```bash
   mkdir -p functions
   cd functions
   npm init -y
   npm install express cors
   ```

2. **Create `functions/index.js`** (convert `local_admissions_server.js` logic)

3. **Deploy**
   ```bash
   firebase deploy --only functions,hosting
   ```

---

## Project File Structure

```
.
├── index.html                          # Main admission form (static HTML)
├── styles.css                          # Form styles
├── script.js                           # Client-side form logic
├── local_admissions_server.js          # Local backend (Node.js HTTP server)
├── test_sendgrid_email.js              # Email test utility
├── firebase.json                       # Firebase config
├── .firebaserc                         # Firebase project alias
├── data/
│   └── submissions.json                # Stored form submissions
├── public/
│   ├── index.html                      # Static copy for Next.js dev
│   └── script.js                       # Client script copy
├── src/
│   ├── pages/
│   │   └── api/
│   │       └── admissions.ts           # Next.js API route
│   └── app/
│       ├── layout.tsx
│       └── page.tsx
└── README.md                           # Project overview
```

---

## Security Notes

1. **API Keys**
   - Never commit `.env` files or API keys to version control
   - Use environment variables for secrets
   - Rotate SendGrid API keys regularly

2. **Rate Limiting**
   - Local server limits to 60 requests per IP per hour
   - Adjust `RATE_LIMIT_MAX` in `local_admissions_server.js` if needed

3. **Data Privacy**
   - Card numbers are redacted (last 4 digits only stored)
   - Email confirmations contain minimal PII
   - Submissions stored in `data/submissions.json` should be backed up securely

4. **Input Validation**
   - All inputs sanitized and validated server-side
   - Email and phone format checked
   - XSS prevention via string sanitization

---

## Troubleshooting

### Port 3001 Already in Use
```bash
# Windows (PowerShell)
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3001).OwningProcess -Force

# Linux/Mac
lsof -ti:3001 | xargs kill -9
```

### Email Not Sending
1. Check SendGrid API key is valid
2. Verify sender email is authenticated in SendGrid dashboard
3. Check logs: `console.error()` output in terminal

### Firebase Deployment Issues
```bash
firebase login
firebase projects:list
firebase use --add
firebase deploy
```

---

## Next Steps

- [ ] Verify SendGrid sender email
- [ ] Deploy to Firebase Hosting
- [ ] Set up email notifications
- [ ] Configure admin dashboard to view submissions
- [ ] Add payment processing (if needed)

---

## Support

For issues or questions, refer to:
- Firebase Docs: https://firebase.google.com/docs
- SendGrid API: https://sendgrid.com/docs
- Node.js HTTP: https://nodejs.org/en/docs/guides/anatomy-of-an-http-transaction/
