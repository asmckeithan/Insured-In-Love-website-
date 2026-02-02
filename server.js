require('dotenv').config();
const express = require('express');
const sgMail = require('@sendgrid/mail');
const cors = require('cors');

const path = require('path');
const app = express();
app.use(cors());
app.use(express.json());
// serve static files, default index is insured.html
app.use(express.static('.', { index: 'insured.html' }));

// fallback root route: ensure insured.html is served at '/'
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'insured.html')));

// simple request logger to aid debugging
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});

// respond to preflight for /send explicitly
app.options('/send', cors());

const PORT = process.env.PORT || 3000;

if (!process.env.SENDGRID_API_KEY) console.warn('Warning: SENDGRID_API_KEY is not set');
sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

app.post('/send', async (req, res) => {
  const { name, email, phone, message } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

  const from = process.env.SENDER_EMAIL;
  const to = process.env.RECEIVER_EMAIL || from;
  if (!from) return res.status(500).json({ error: 'SENDER_EMAIL not configured on server' });

  const msg = {
    to,
    from,
    subject: `New quote request from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || ''}\n\nMessage:\n${message || ''}`,
    html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Phone:</strong> ${phone || ''}</p><p><strong>Message:</strong><br>${(message || '').replace(/\n/g, '<br>')}</p>`
  };

  try {
    const info = await sgMail.send(msg);
    res.json({ ok: true, info });
  } catch (err) {
    console.error('SendGrid error', err);
    const payload = { error: 'Failed to send email via SendGrid', details: err && err.message };
    if (err && err.code) payload.code = err.code;
    if (err && err.response && err.response.body) payload.response = err.response.body;
    res.status(500).json(payload);
  }
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
