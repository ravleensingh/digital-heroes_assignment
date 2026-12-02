const BREVO_EMAIL_API_URL = 'https://api.brevo.com/v3/smtp/email';

const parseSender = (from) => {
  if (!from) throw new Error('EMAIL_FROM is missing in environment variables');
  const match = from.match(/^\s*(.*?)\s*<([^<>]+)>\s*$/);
  if (!match) return { email: from.trim() };

  const name = match[1].trim().replace(/^["']|["']$/g, '');
  return { ...(name && { name }), email: match[2].trim() };
};

const sendEmail = async (message, label) => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) throw new Error('BREVO_API_KEY is missing in environment variables');

  const response = await fetch(BREVO_EMAIL_API_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      sender: parseSender(process.env.EMAIL_FROM),
      to: [{ email: message.to }],
      subject: message.subject,
      htmlContent: message.html
    })
  });

  const responseText = await response.text();
  let result = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      result = { message: responseText };
    }
  }

  if (!response.ok) {
    const errorMessage = result?.message || result?.code || `HTTP ${response.status}`;
    console.error(`${label} email send failed`, {
      statusCode: response.status,
      message: errorMessage
    });
    throw new Error(`Brevo rejected the email: ${errorMessage}`);
  }

  console.log(`${label} email accepted`, { messageId: result?.messageId });
  return result;
};

const baseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:#111;border-radius:16px;overflow:hidden;border:1px solid #1e3a2f">
    <div style="background:linear-gradient(135deg,#0d4a2e,#1a7a4a);padding:32px;text-align:center">
      <h1 style="margin:0;color:#fff;font-size:28px;font-weight:800;letter-spacing:-0.5px">⛳ Digital Heroes</h1>
      <p style="margin:8px 0 0;color:#a7f3d0;font-size:14px">Golf Charity Subscription Platform</p>
    </div>
    <div style="padding:40px 32px;color:#e5e7eb">${content}</div>
    <div style="padding:24px 32px;background:#0d0d0d;text-align:center;border-top:1px solid #1e3a2f">
      <p style="margin:0;color:#6b7280;font-size:12px">© 2026 Digital Heroes · digitalheroes.co.in</p>
    </div>
  </div>
</body>
</html>`;

const sendOTPEmail = async (email, otp, type) => {
  const configs = {
    signup: {
      subject: 'Verify your Digital Heroes account',
      body: `<h2 style="color:#34d399;margin:0 0 16px">Welcome to Digital Heroes! 🎉</h2>
        <p style="color:#9ca3af;margin:0 0 24px">Use the code below to verify your email address:</p>
        <div style="background:#0d4a2e;border-radius:12px;padding:24px;text-align:center;margin:0 0 24px">
          <span style="font-size:40px;font-weight:800;color:#34d399;letter-spacing:8px">${otp}</span>
        </div>
        <p style="color:#6b7280;font-size:13px;margin:0">This code expires in 10 minutes. Do not share it with anyone.</p>`
    },
    'password-reset': {
      subject: 'Reset your Digital Heroes password',
      body: `<h2 style="color:#34d399;margin:0 0 16px">Password Reset Request</h2>
        <p style="color:#9ca3af;margin:0 0 24px">Use the code below to reset your password:</p>
        <div style="background:#0d4a2e;border-radius:12px;padding:24px;text-align:center;margin:0 0 24px">
          <span style="font-size:40px;font-weight:800;color:#34d399;letter-spacing:8px">${otp}</span>
        </div>
        <p style="color:#6b7280;font-size:13px;margin:0">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>`
    },
    'profile-update': {
      subject: 'Confirm your Digital Heroes profile changes',
      body: `<h2 style="color:#34d399;margin:0 0 16px">Confirm Profile Changes</h2>
        <p style="color:#9ca3af;margin:0 0 24px">Use the code below to confirm your profile update:</p>
        <div style="background:#0d4a2e;border-radius:12px;padding:24px;text-align:center;margin:0 0 24px">
          <span style="font-size:40px;font-weight:800;color:#34d399;letter-spacing:8px">${otp}</span>
        </div>
        <p style="color:#6b7280;font-size:13px;margin:0">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>`
    }
  };

  const config = configs[type] || configs.signup;
  const msg = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: config.subject,
    html: baseTemplate(config.body)
  };

  return sendEmail(msg, 'OTP');
};

const sendDrawResultEmail = async (email, name, drawData) => {
  const body = `<h2 style="color:#34d399;margin:0 0 16px">Monthly Draw Results Are In! 🏆</h2>
    <p style="color:#9ca3af;margin:0 0 16px">Hi ${name}, the draw for ${drawData.month}/${drawData.year} has been published.</p>
    <p style="color:#9ca3af;margin:0 0 24px">Winning numbers: <strong style="color:#34d399">${drawData.numbers.join(' · ')}</strong></p>
    <p style="color:#9ca3af;margin:0">Log in to your dashboard to check your results.</p>`;

  const msg = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: `Draw Results — ${drawData.month}/${drawData.year}`,
    html: baseTemplate(body)
  };

  return sendEmail(msg, 'Draw result');
};

const sendWinnerEmail = async (email, name, prize) => {
  const body = `<h2 style="color:#fbbf24;margin:0 0 16px">🎉 Congratulations, ${name}!</h2>
    <p style="color:#9ca3af;margin:0 0 16px">You've won <strong style="color:#34d399">£${(prize / 100).toFixed(2)}</strong> in this month's Digital Heroes draw!</p>
    <p style="color:#9ca3af;margin:0">Please log in to your dashboard to submit your verification proof and claim your prize.</p>`;

  const msg = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: "You're a Digital Heroes Winner! 🏆",
    html: baseTemplate(body)
  };

  return sendEmail(msg, 'Winner');
};

module.exports = { sendOTPEmail, sendDrawResultEmail, sendWinnerEmail };
