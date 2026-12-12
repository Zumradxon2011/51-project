// CineBook Telegram bot: lets Telegram users book cinema seats through the CineBook API.
// No extra libraries: Telegram Bot API and CineBook API are both plain HTTP, Node 24 has fetch.
require("dotenv").config({ quiet: true });
const crypto = require("crypto");

const BOT_TOKEN = process.env.BOT_TOKEN;
// let: in webhook mode the server points the bot at itself (see setApiUrl)
let API_URL = (process.env.API_URL || "https://five1-project-1.onrender.com").replace(/\/$/, "");
// Secret used to derive each Telegram user's API password (never stored anywhere)
const BOT_SECRET = process.env.BOT_SECRET || BOT_TOKEN;
const TG_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;
const WEBHOOK_PATH = "/telegram/webhook";

// Telegram sends this value in the X-Telegram-Bot-Api-Secret-Token header,
// so only Telegram (not random visitors) can post updates to our webhook
const webhookSecret = () =>
  BOT_TOKEN ? crypto.createHmac("sha256", BOT_TOKEN).update("cinebook-webhook").digest("hex") : "";

const setApiUrl = (url) => {
  API_URL = url.replace(/\/$/, "");
};

const UZ_MONTHS = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];

// ---------- Telegram ----------

async function tg(method, params = {}) {
  const res = await fetch(`${TG_URL}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
    signal: AbortSignal.timeout(65_000)
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method}: ${data.description}`);
  return data.result;
}

// ---------- CineBook API ----------

// Render free tier sleeps; the first request can take ~1 minute, so the timeout is generous
async function api(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(90_000)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

// Each Telegram user gets their own API account: tg<id>@cinebook.bot
// The password is an HMAC of the Telegram id, so the bot never has to store passwords.
const tokens = new Map(); // telegramId -> JWT

function credentials(tgUser) {
  return {
    email: `tg${tgUser.id}@cinebook.bot`,
    password: crypto.createHmac("sha256", BOT_SECRET).update(`cinebook:${tgUser.id}`).digest("hex")
  };
}

async function getToken(tgUser) {
  if (tokens.has(tgUser.id)) return tokens.get(tgUser.id);

  const creds = credentials(tgUser);
  let login = await api("/auth/login", { method: "POST", body: creds });

  if (login.status === 401) {
    // First visit: create the account, then log in
    const name = [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ") || "Telegram user";
    const reg = await api("/auth/register", { method: "POST", body: { name, ...creds } });
    if (reg.status !== 201) throw new Error(`register ${reg.status}: ${reg.data.error}`);
    login = await api("/auth/login", { method: "POST", body: creds });
  }

  if (login.status !== 200) throw new Error(`login ${login.status}: ${login.data.error}`);
  tokens.set(tgUser.id, login.data.token);
  return login.data.token;
}

// Calls an auth-protected endpoint; if the JWT expired, logs in again once
async function authApi(tgUser, path, options = {}) {
  let res = await api(path, { ...options, token: await getToken(tgUser) });
  if (res.status === 401) {
    tokens.delete(tgUser.id);
    res = await api(path, { ...options, token: await getToken(tgUser) });
  }
  return res;
}

// ---------- Helpers ----------

// "2026-10-04T15:00" -> "4-okt, 15:00" (no Intl: uz-UZ locale support differs between runtimes)
function formatTime(iso) {
  const [date, time] = iso.split("T");
  const [, month, day] = date.split("-").map(Number);
  return `${day}-${UZ_MONTHS[month - 1]}, ${time}`;
}

const button = (text, data) => ({ text, callback_data: data });

// API text goes into HTML messages; <, > and & would break Telegram's parser
const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- Screens ----------

async function moviesScreen() {
  const { data } = await api("/movies?limit=50");
  const rows = data.data.map((m) => [button(`🎬 ${m.title} (⭐ ${m.rating})`, `m:${m.id}`)]);
  return { text: "Filmni tanlang:", reply_markup: { inline_keyboard: rows } };
}

async function sessionsScreen(movieId) {
  const [{ data: movie }, { data: sessions }] = await Promise.all([api(`/movies/${movieId}`), api("/sessions")]);
  const list = sessions.filter((s) => s.movieId === movieId);
  const rows = list.map((s) => [button(`🕒 ${formatTime(s.time)} · ${s.hall}-zal`, `s:${s.id}`)]);
  rows.push([button("⬅️ Filmlar", "movies")]);
  const text =
    `🎬 <b>${escapeHtml(movie.title)}</b>\n` +
    `⭐ ${movie.rating} · ${escapeHtml(movie.genre)} · ${movie.duration} daqiqa\n\n` +
    `${escapeHtml(movie.description || "")}\n\n` +
    (list.length ? "Seansni tanlang:" : "Bu film uchun seans yo'q.");
  return {
    text,
    parse_mode: "HTML",
    // Poster shown as a large preview above the text; message stays editable as plain text
    link_preview_options: movie.poster
      ? { url: movie.poster, prefer_large_media: true, show_above_text: true }
      : { is_disabled: true },
    reply_markup: { inline_keyboard: rows }
  };
}

async function seatsScreen(sessionId) {
  const [{ data: session }, { data: map }] = await Promise.all([
    api(`/sessions/${sessionId}`),
    api(`/sessions/${sessionId}/seats`)
  ]);
  const rows = [];
  for (let r = 1; r <= map.rows; r++) {
    rows.push(
      map.seats
        .filter((s) => s.row === r)
        .map((s) => (s.taken ? button("✖", "taken") : button(String(s.seat), `b:${sessionId}:${r}:${s.seat}`)))
    );
  }
  rows.push([button("🔄 Yangilash", `s:${sessionId}`), button("⬅️ Seanslar", `m:${session.movieId}`)]);
  const free = map.seats.filter((s) => !s.taken).length;
  const text =
    `🎬 <b>${escapeHtml(session.movie.title)}</b> · ${formatTime(session.time)} · ${escapeHtml(map.hall)}-zal\n` +
    `Bo'sh joylar: ${free}/${map.seats.length}\n\n` +
    `🎞 EKRAN shu tomonda\n1-qator tepada. Raqam — bo'sh joy, ✖ — band.\nJoyni bosing:`;
  // Explicitly disable the preview so the poster from the movie screen does not linger after edit
  return {
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: rows }
  };
}

async function myBookingsScreen(tgUser) {
  const [{ data: bookings }, { data: sessions }] = await Promise.all([
    authApi(tgUser, "/bookings/my"),
    api("/sessions")
  ]);
  if (!bookings.length) {
    return {
      text: "Sizda hali bilet yo'q. /filmlar — film tanlash",
      reply_markup: { inline_keyboard: [[button("🎬 Filmlar", "movies")]] }
    };
  }
  const lines = [];
  const rows = [];
  for (const b of bookings) {
    const s = sessions.find((x) => x.id === b.sessionId);
    const where = s ? `${s.movie.title} · ${formatTime(s.time)} · ${s.hall}-zal` : `Seans #${b.sessionId}`;
    lines.push(`🎟 #${b.id} — ${where}, ${b.row}-qator ${b.seat}-joy`);
    rows.push([button(`❌ #${b.id} ni bekor qilish`, `c:${b.id}`)]);
  }
  return { text: `Sizning biletlaringiz:\n\n${lines.join("\n")}`, reply_markup: { inline_keyboard: rows } };
}

// ---------- Handlers ----------

async function onMessage(msg) {
  const chat_id = msg.chat.id;
  const command = (msg.text || "").split(/[\s@]/)[0];

  if (command === "/start") {
    await tg("sendMessage", {
      chat_id,
      text:
        `Salom, ${msg.from.first_name}! 🍿\nMen CineBook botiman — kino uchun joy band qilaman.\n\n` +
        `/filmlar — filmlar va seanslar\n/biletlarim — band qilgan joylarim`
    });
    return;
  }

  if (command === "/filmlar" || command === "/biletlarim") {
    // Render may be waking up: tell the user right away instead of staying silent
    const wait = await tg("sendMessage", { chat_id, text: "⏳ Yuklanmoqda..." });
    const screen = command === "/filmlar" ? await moviesScreen() : await myBookingsScreen(msg.from);
    await tg("editMessageText", { chat_id, message_id: wait.message_id, ...screen });
    return;
  }

  await tg("sendMessage", { chat_id, text: "Buyruqlar: /filmlar, /biletlarim" });
}

async function onCallback(cb) {
  const chat_id = cb.message.chat.id;
  const message_id = cb.message.message_id;
  const [action, ...args] = cb.data.split(":");
  const nums = args.map(Number);
  let notice = "";

  if (action === "taken") {
    return tg("answerCallbackQuery", { callback_query_id: cb.id, text: "Bu joy band ✖" });
  }

  // Answer quickly so the button stops "loading"; slow API calls happen after this
  if (action !== "b" && action !== "c") {
    await tg("answerCallbackQuery", { callback_query_id: cb.id }).catch(() => {});
  }

  let screen;
  if (action === "movies") screen = await moviesScreen();
  else if (action === "m") screen = await sessionsScreen(nums[0]);
  else if (action === "s") screen = await seatsScreen(nums[0]);
  else if (action === "b") {
    const [sessionId, row, seat] = nums;
    const res = await authApi(cb.from, "/bookings", { method: "POST", body: { sessionId, row, seat } });
    notice = res.status === 201 ? `✅ ${row}-qator ${seat}-joy band qilindi! (#${res.data.id})` : `⚠️ ${res.data.error}`;
    screen = await seatsScreen(sessionId);
  } else if (action === "c") {
    const res = await authApi(cb.from, `/bookings/${nums[0]}`, { method: "DELETE" });
    notice = res.status === 200 ? `🗑 #${nums[0]} bekor qilindi` : `⚠️ ${res.data.error}`;
    screen = await myBookingsScreen(cb.from);
  } else return;

  if (notice) {
    // show_alert pops a dialog; the callback may be too old after a slow Render start, so also send a message
    await tg("answerCallbackQuery", { callback_query_id: cb.id, text: notice, show_alert: true }).catch(() =>
      tg("sendMessage", { chat_id, text: notice })
    );
  }

  await tg("editMessageText", { chat_id, message_id, ...screen }).catch((err) => {
    // Pressing "Yangilash" with no changes is not an error worth reporting
    if (!err.message.includes("message is not modified")) throw err;
  });
}

// ---------- Setup ----------

const COMMANDS = [
  { command: "filmlar", description: "Filmlar va seanslar" },
  { command: "biletlarim", description: "Band qilgan joylarim" }
];

// Webhook mode (Render): Telegram POSTs every update to publicUrl + WEBHOOK_PATH
async function setupWebhook(publicUrl) {
  const url = publicUrl.replace(/\/$/, "") + WEBHOOK_PATH;
  await tg("setWebhook", {
    url,
    secret_token: webhookSecret(),
    allowed_updates: ["message", "callback_query"]
  });
  await tg("setMyCommands", { commands: COMMANDS });
  const me = await tg("getMe");
  console.log(`@${me.username} webhook rejimida: ${url}, API: ${API_URL}`);
}

// ---------- Main loop (long polling, local only) ----------

async function main() {
  if (!BOT_TOKEN) {
    console.error("BOT_TOKEN topilmadi: .env fayliga BOT_TOKEN=... qo'shing (BotFather bergan token)");
    process.exit(1);
  }

  // A bot has either a webhook or polling, never both. Do not silently delete
  // the webhook here: that would switch the Render bot off.
  const info = await tg("getWebhookInfo");
  if (info.url) {
    console.error(
      `Bu botda webhook yoqilgan (${info.url}), bot Render'da ishlayapti.\n` +
        `Lokal polling uchun avval webhookni o'chiring: npm run bot -- --delete-webhook`
    );
    if (!process.argv.includes("--delete-webhook")) process.exit(1);
    await tg("deleteWebhook");
    console.log("Webhook o'chirildi. Render qayta ishga tushganda uni yana yoqadi.");
  }

  const me = await tg("getMe");
  await tg("setMyCommands", { commands: COMMANDS });
  console.log(`@${me.username} polling rejimida ishga tushdi, API: ${API_URL}`);

  let offset = 0;
  for (;;) {
    let updates;
    try {
      // Telegram holds the request up to 30 s until a new update arrives
      updates = await tg("getUpdates", { offset, timeout: 30, allowed_updates: ["message", "callback_query"] });
    } catch (err) {
      console.error("getUpdates xatosi:", err.message);
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }

    for (const update of updates) {
      offset = update.update_id + 1;
      // Each update runs on its own so one slow API call does not block other users
      handle(update);
    }
  }
}

async function handle(update) {
  try {
    if (update.message) await onMessage(update.message);
    else if (update.callback_query) await onCallback(update.callback_query);
  } catch (err) {
    console.error("Xatolik:", err.message);
    const chat_id = update.message?.chat.id ?? update.callback_query?.message.chat.id;
    if (chat_id) await tg("sendMessage", { chat_id, text: "⚠️ Xatolik yuz berdi, birozdan keyin qayta urinib ko'ring." }).catch(() => {});
  }
}

if (require.main === module) main();

module.exports = {
  enabled: Boolean(BOT_TOKEN),
  WEBHOOK_PATH,
  webhookSecret,
  setApiUrl,
  setupWebhook,
  handleUpdate: handle,
  // exported for tests
  api, credentials, formatTime, moviesScreen, sessionsScreen, seatsScreen, myBookingsScreen, getToken, authApi
};
