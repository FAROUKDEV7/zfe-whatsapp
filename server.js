/**
 * Z.F.E WhatsApp Automation Service
 * يشتغل على port 3001
 * Django يبعتله POST /send → يرسل واتساب تلقائياً
 * أول تشغيل → سكن QR من http://localhost:3001/qr
 * بعدها الجلسة محفوظة في ./wwebjs_auth
 */

const { Client, LocalAuth } = require('whatsapp-web.js');
const express  = require('express');
const qrcode   = require('qrcode-terminal');
const QRCode   = require('qrcode');

const app = express();
app.use(express.json());

// State
let isReady   = false;
let qrBase64  = null;
const queue   = [];

const client = new Client({
  authStrategy: new LocalAuth({ dataPath: './wwebjs_auth' }),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage','--disable-gpu'],
  },
});

client.on('qr', async (qr) => {
  isReady = false;
  console.log('\n==============================');
  console.log('  افتح: http://localhost:3001/qr');
  console.log('==============================\n');
  qrcode.generate(qr, { small: true });
  try { qrBase64 = await QRCode.toDataURL(qr); } catch {}
});

client.on('ready', () => {
  isReady = true; qrBase64 = null;
  console.log('\n✅ WhatsApp جاهز!\n');
  while (queue.length) { const {phone,message} = queue.shift(); _send(phone,message); }
});

client.on('authenticated', () => console.log('🔐 تم التوثيق'));
client.on('auth_failure',  () => { isReady = false; });
client.on('disconnected',  (r) => { isReady = false; setTimeout(() => client.initialize(), 5000); });

function formatPhone(phone) {
  phone = String(phone).replace(/[\s\-\+]/g,'');
  if (phone.startsWith('0') && phone.length === 11) phone = '2' + phone;
  return phone + '@c.us';
}

async function _send(phone, message) {
  try {
    await client.sendMessage(formatPhone(phone), message);
    console.log(`✅ → ${phone}`);
    return true;
  } catch(e) {
    console.error(`❌ → ${phone}: ${e.message}`);
    return false;
  }
}

// GET /status
app.get('/status', (req, res) => res.json({ ready: isReady, hasQR: !!qrBase64, qr: qrBase64 }));

// GET /qr → صفحة HTML
app.get('/qr', (req, res) => {
  if (isReady) return res.send('<html dir="rtl"><body style="font-family:Cairo,sans-serif;text-align:center;padding:3rem;background:#f0f2f5"><div style="background:white;border-radius:16px;padding:2rem;display:inline-block;box-shadow:0 4px 20px rgba(0,0,0,.1)"><h2 style="color:#25D366">✅ واتساب متصل!</h2><p style="color:#666">الرسائل بتتبعت تلقائياً 🎉</p></div></body></html>');
  if (!qrBase64) return res.send('<html dir="rtl"><body style="font-family:Cairo,sans-serif;text-align:center;padding:3rem;background:#f0f2f5"><div style="background:white;border-radius:16px;padding:2rem;display:inline-block"><h2>⏳ جاري التشغيل...</h2><p>انتظر ثانية وأعد تحميل الصفحة</p></div><script>setTimeout(()=>location.reload(),3000)</script></body></html>');
  res.send(`<html dir="rtl"><head><title>Z.F.E QR</title><style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#f0f2f5}.box{background:white;border-radius:16px;padding:2rem 3rem;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,.1)}h2{color:#128C7E}p{color:#666;font-size:.88rem}img{width:260px;height:260px;border:4px solid #25D366;border-radius:12px}small{display:block;margin-top:.8rem;color:#aaa;font-size:.78rem}</style></head><body><div class="box"><h2>📱 معهد Z.F.E</h2><p>واتساب ← القائمة ← الأجهزة المرتبطة ← ربط جهاز</p><img src="${qrBase64}"/><small>تحديث تلقائي كل 5 ثواني</small></div><script>setTimeout(()=>location.reload(),5000)</script></body></html>`);
});

// POST /send  ← Django يبعت هنا
app.post('/send', async (req, res) => {
  const { phone, message } = req.body;
  if (!phone || !message) return res.status(400).json({ success:false, error:'phone و message مطلوبان' });
  if (!isReady) {
    queue.push({ phone, message });
    return res.status(202).json({ success:false, queued:true, error:'في قائمة الانتظار', qrUrl:'http://localhost:3001/qr' });
  }
  const ok = await _send(phone, message);
  res.status(ok?200:500).json({ success:ok });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log('\n╔══════════════════════════════════════╗');
  console.log(`║  Z.F.E WhatsApp  → localhost:${PORT}     ║`);
  console.log(`║  QR Code → localhost:${PORT}/qr          ║`);
  console.log('╚══════════════════════════════════════╝\n');
});

client.initialize();


