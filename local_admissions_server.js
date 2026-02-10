const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 3001
const DATA_DIR = path.join(__dirname, 'data')
const FILE_PATH = path.join(DATA_DIR, 'submissions.json')

// Basic in-memory rate limiter: max 60 requests per 60 minutes per IP
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000
const RATE_LIMIT_MAX = 60
const rateMap = new Map()

function sendJSON(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(payload))
}

function now() {
  return Date.now()
}

function checkRateLimit(ip) {
  const entry = rateMap.get(ip) || { count: 0, start: now() }
  if (now() - entry.start > RATE_LIMIT_WINDOW_MS) {
    entry.count = 0
    entry.start = now()
  }
  entry.count += 1
  rateMap.set(ip, entry)
  return entry.count <= RATE_LIMIT_MAX
}

function sanitizeString(s) {
  if (!s) return ''
  return String(s).replace(/[<>]/g, '')
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function validatePhone(phone) {
  return /^[\d\s\-\+\(\)]{7,20}$/.test(phone || '')
}

function redactCard(card) {
  if (!card) return ''
  const digits = String(card).replace(/\D/g, '')
  return digits.length >= 4 ? '**** **** **** ' + digits.slice(-4) : 'REDACTED'
}

function atomicWrite(filePath, content) {
  const tmp = filePath + '.tmp'
  fs.writeFileSync(tmp, content, 'utf8')
  fs.renameSync(tmp, filePath)
}

const server = http.createServer((req, res) => {
  // Allow simple CORS for local testing
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Admin-Token')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  const ip = req.socket.remoteAddress || 'unknown'

  // Rate limit
  if (!checkRateLimit(ip)) {
    return sendJSON(res, 429, { error: 'Rate limit exceeded' })
  }

  // POST /api/admissions
  if (req.method === 'POST' && req.url === '/api/admissions') {
    let body = ''
    let size = 0
    req.on('data', chunk => {
      size += chunk.length
      if (size > 1e6) { // ~1MB
        req.socket.destroy()
      }
      body += chunk.toString()
    })

    req.on('end', () => {
      try {
        const data = JSON.parse(body)

        // Basic validation
        const required = ['studentName', 'parentName', 'email', 'program']
        for (const field of required) {
          if (!data[field]) return sendJSON(res, 400, { error: field + ' is required' })
        }

        if (!validateEmail(data.email)) return sendJSON(res, 400, { error: 'Invalid email' })
        if (data.phone && !validatePhone(data.phone)) return sendJSON(res, 400, { error: 'Invalid phone' })

        const submission = {
          id: Date.now().toString(),
          studentName: sanitizeString(data.studentName),
          dateOfBirth: sanitizeString(data.dateOfBirth || ''),
          gender: sanitizeString(data.gender || ''),
          program: sanitizeString(data.program || ''),
          studentId: sanitizeString(data.studentId || ''),
          parentName: sanitizeString(data.parentName),
          email: sanitizeString(data.email),
          phone: sanitizeString(data.phone || ''),
          address: sanitizeString(data.address || ''),
          previousSchool: sanitizeString(data.previousSchool || ''),
          reason: sanitizeString(data.reason || ''),
          paymentMethod: sanitizeString(data.paymentMethod || ''),
          mtnNumber: sanitizeString(data.mtnNumber || ''),
          cardNumber: redactCard(data.cardNumber || ''),
          ip: ip,
          userAgent: req.headers['user-agent'] || '',
          createdAt: new Date().toISOString(),
        }

        if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR)

        let submissions = []
        if (fs.existsSync(FILE_PATH)) {
          try {
            submissions = JSON.parse(fs.readFileSync(FILE_PATH, 'utf8')) || []
          } catch (e) {
            submissions = []
          }
        }

        submissions.push(submission)
        atomicWrite(FILE_PATH, JSON.stringify(submissions, null, 2))

        console.log(`[${new Date().toISOString()}] Saved submission ${submission.id} from ${ip}`)
        // Send confirmation email via SendGrid if configured
        (async () => {
          try {
            const SENDGRID_KEY = process.env.SENDGRID_API_KEY
            const FROM_EMAIL = process.env.FROM_EMAIL
            if (SENDGRID_KEY && FROM_EMAIL) {
              let sg
              try {
                sg = require('@sendgrid/mail')
              } catch (e) {
                console.warn('SendGrid package not installed; skipping email')
              }
              if (sg) {
                sg.setApiKey(SENDGRID_KEY)
                const msg = {
                  to: submission.email,
                  from: FROM_EMAIL,
                  subject: 'Admission Application Received',
                  text: `Dear ${submission.parentName},\n\nWe have received the admission application for ${submission.studentName} (Program: ${submission.program}).\nApplication ID: ${submission.id}\n\nWe will review and contact you within 2-3 business days.\n\nRegards,\nAdmissions Team`,
                  html: `<p>Dear ${submission.parentName},</p><p>We have received the admission application for <strong>${submission.studentName}</strong> (Program: ${submission.program}).</p><p><strong>Application ID:</strong> ${submission.id}</p><p>We will review and contact you within 2-3 business days.</p><p>Regards,<br/>Admissions Team</p>`,
                }
                try {
                  await sg.send(msg)
                  console.log(`Confirmation email sent to ${submission.email}`)
                } catch (e) {
                  console.error('Failed to send confirmation email:', e && e.message ? e.message : e)
                }
              }
            }
          } catch (err) {
            console.error('Error in email send flow:', err)
          }
        })()

        return sendJSON(res, 200, { success: true, id: submission.id })
      } catch (err) {
        console.error('Error handling submission:', err)
        return sendJSON(res, 400, { error: 'Invalid request body' })
      }
    })

    return
  }

  // GET /api/submissions -> admin-only: require ADMIN_TOKEN or localhost
  if (req.method === 'GET' && req.url === '/api/submissions') {
    const adminToken = process.env.ADMIN_TOKEN || ''
    const provided = req.headers['x-admin-token'] || ''
    const isLocal = ip === '::1' || ip === '127.0.0.1' || ip.endsWith('127.0.0.1')
    if (!isLocal && adminToken && provided !== adminToken) {
      return sendJSON(res, 403, { error: 'Forbidden' })
    }

    try {
      const content = fs.existsSync(FILE_PATH) ? fs.readFileSync(FILE_PATH, 'utf8') : '[]'
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(content)
    } catch (err) {
      console.error('Error reading submissions:', err)
      return sendJSON(res, 500, { error: 'Could not read submissions' })
    }
  }

  // Fallback
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not found' }))
})

server.listen(PORT, () => {
  console.log(`Local admissions server listening on http://localhost:${PORT}`)
})
