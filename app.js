// ⚠️ Em desenvolvimento use http://localhost:3000, em produção use https://tracktopic.com.br
const API_BASE_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3000'
  : 'https://tracktopic.com.br'

const form = document.getElementById('signupForm');
const statusMsg = document.getElementById('statusMsg');
const submitBtn = document.getElementById('submitBtn');
const nextEditionEl = document.getElementById('nextEdition');
const ticketNumberEl = document.getElementById('ticketNumber');

// Horários das edições (a cada 12h): 08:00 e 20:00
const EDITION_HOURS = [6, 18];

function getNextEdition(now = new Date()) {
  const candidates = EDITION_HOURS.map((h) => {
    const d = new Date(now);
    d.setHours(h, 0, 0, 0);
    return d;
  });

  let next = candidates.find((d) => d > now);
  if (!next) {
    next = new Date(now);
    next.setDate(next.getDate() + 1);
    next.setHours(EDITION_HOURS[0], 0, 0, 0);
  }
  return next;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function tickCountdown() {
  const now = new Date();
  const next = getNextEdition(now);
  const diff = Math.max(0, next - now);

  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);

  nextEditionEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function setTicketNumber() {
  // Numero simbolico do boletim baseado na data (so estetico, nao vem do backend)
  const start = new Date('2026-01-01T00:00:00');
  const now = new Date();
  const editionsPerDay = EDITION_HOURS.length;
  const daysPassed = Math.floor((now - start) / 86_400_000);
  const number = Math.max(1, daysPassed * editionsPerDay + 1);
  ticketNumberEl.textContent = `#${String(number).padStart(4, '0')}`;
}

function setStatus(message, state) {
  statusMsg.textContent = message;
  statusMsg.dataset.state = state || '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const phoneNumber = document.getElementById('phoneNumber').value.trim();

  if (!phoneNumber) {
    setStatus('Digite um número de WhatsApp válido.', 'error');
    return;
  }

  submitBtn.disabled = true;
  setStatus('Cadastrando...', '');

  try {
    const res = await fetch(`${API_BASE_URL}/api/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phoneNumber })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Não foi possível cadastrar.');
    }

    setStatus('✓ Cadastro feito! Você vai receber o próximo boletim.', 'ok');
    form.reset();
  } catch (err) {
    setStatus(err.message || 'Erro ao cadastrar. Tente novamente.', 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

setTicketNumber();
tickCountdown();
setInterval(tickCountdown, 1000);
