# Insured In Love — Local mailer (SendGrid)

This repo includes a small Express server that forwards contact form submissions to an email address using SendGrid's API.

Setup

1. Install dependencies:

```bash
npm install
```

2.Create a `.env` file in the project root based on `.env.example` and set your SendGrid credentials.

Environment variables:

- `SENDGRID_API_KEY` — your SendGrid API key
- `SENDER_EMAIL` — verified sender email in SendGrid (from address)
- `RECEIVER_EMAIL` — where to forward messages (defaults to `SENDER_EMAIL`)
- `PORT` — optional server port (default 3000)

How to get a SendGrid API key

1. Sign in to your SendGrid account (https://app.sendgrid.com/).
2. Go to Settings → API Keys → Create API Key. Save the key and put it in `SENDGRID_API_KEY`.
3. Verify the sender identity or domain for `SENDER_EMAIL` in SendGrid (SendGrid requires verified senders).

Run

```bash
npm start
```

Open `http://localhost:3000/insured.html` in your browser and submit the contact form. The page posts JSON to `/send` which forwards an email via SendGrid.

Security notes

- Do not commit `.env` to source control. Add it to `.gitignore`.
- For production, keep your SendGrid key secret and consider using environment management on your hosting provider.
