require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// Supabase client
let supabase;
if (process.env.SUPABASE_URL && process.env.SUPABASE_KEY) {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
} else {
  console.warn('Supabase credentials missing. Cloud features will be disabled.');
}

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '.')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

function verifySignature(req) {
  const signature = req.headers['x-hub-signature-256'];
  if (!signature) return false;
  const elements = signature.split('=');
  const signatureHash = elements[1];
  const expectedHash = crypto
    .createHmac('sha256', process.env.APP_SECRET || '')
    .update(JSON.stringify(req.body))
    .digest('hex');
  return signatureHash === expectedHash;
}

app.post('/webhook', async (req, res) => {
  if (process.env.APP_SECRET && !verifySignature(req)) return res.sendStatus(403);
  const body = req.body;
  if (body.object === 'whatsapp_business_account') {
    if (body.entry && body.entry[0].changes && body.entry[0].changes[0].value.messages) {
      const msg = body.entry[0].changes[0].value.messages[0];
      const from = msg.from;
      const text = msg.text ? msg.text.body : '';
      if (text) await processWhatsAppMessage(from, text);
    }
    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

async function processWhatsAppMessage(from, text) {
  if (!supabase) return;
  const parts = text.split(' ');
  if (parts.length < 3) return;
  const typeInput = parts[0].toLowerCase();
  const amount = parseFloat(parts[1]);
  const description = parts.slice(2).join(' ');
  if (isNaN(amount)) return;
  let type = typeInput === 'masuk' ? 'income' : (typeInput === 'keluar' ? 'expense' : null);
  if (!type) return;

  try {
    let { data: profile, error: pError } = await supabase.from('profiles').select('id').eq('whatsapp_number', from).single();
    if (pError && pError.code === 'PGRST116') {
      const { data: newProfile, error: cError } = await supabase.from('profiles').insert([{ whatsapp_number: from, user_name: 'WA User' }]).select().single();
      if (cError) throw cError;
      profile = newProfile;
    }
    const tx = { id: 'tx' + Date.now(), profile_id: profile.id, type, amount, description, date: new Date().toISOString().split('T')[0], category: 'c4' };
    await supabase.from('transactions').insert([tx]);
    if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
      await axios.post(`https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        { messaging_product: 'whatsapp', to: from, type: 'text', text: { body: `✅ Berhasil mencatat ${type === 'income' ? 'Pemasukan' : 'Pengeluaran'}: ${amount} - ${description}` } },
        { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` } }
      );
    }
  } catch (error) { console.error(error); }
}

app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) res.status(200).send(challenge);
  else res.sendStatus(403);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
