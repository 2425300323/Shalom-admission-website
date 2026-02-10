// Standalone SendGrid email test script
// Usage: SENDGRID_API_KEY=your_key FROM_EMAIL=sender@example.com node test_sendgrid_email.js

const SENDGRID_KEY = process.env.SENDGRID_API_KEY
const FROM_EMAIL = process.env.FROM_EMAIL
const TO_EMAIL = process.argv[2] || 'test@example.com' // Change via arg or env

if (!SENDGRID_KEY || !FROM_EMAIL) {
  console.error('Error: Please set SENDGRID_API_KEY and FROM_EMAIL environment variables')
  console.error('Usage: SENDGRID_API_KEY=your_key FROM_EMAIL=sender@example.com node test_sendgrid_email.js [to_email]')
  process.exit(1)
}

// Use https to send via SendGrid REST API (no package needed)
const https = require('https')

const payload = JSON.stringify({
  personalizations: [
    {
      to: [{ email: TO_EMAIL }],
      subject: 'Test: Admission Application Received'
    }
  ],
  from: { email: FROM_EMAIL },
  content: [
    {
      type: 'text/html',
      value: `<p>Dear Test Parent,</p><p>This is a test confirmation email from the Shalom Website admissions system.</p><p><strong>Application ID:</strong> TEST-123456</p><p>If you receive this, SendGrid is correctly configured!</p><p>Regards,<br/>Admissions Team</p>`
    }
  ]
})

const options = {
  hostname: 'api.sendgrid.com',
  port: 443,
  path: '/v3/mail/send',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
    'Authorization': 'Bearer ' + SENDGRID_KEY
  }
}

console.log(`Sending test email to ${TO_EMAIL}...`)

const req = https.request(options, (res) => {
  console.log('Status:', res.statusCode)

  let body = ''
  res.on('data', chunk => body += chunk)
  res.on('end', () => {
    if (res.statusCode === 202) {
      console.log('✓ Email sent successfully!')
      console.log('You should receive it in a few moments.')
    } else {
      console.log('Response:', body)
      console.error('✗ Failed to send email')
    }
    process.exit(res.statusCode === 202 ? 0 : 1)
  })
})

req.on('error', (e) => {
  console.error('Request error:', e.message)
  process.exit(1)
})

req.write(payload)
req.end()
