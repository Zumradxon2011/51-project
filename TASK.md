🎬 Vazifa: CineBook API (kinoteatr joy band qilish backend'i)

Vaqt: 60 daqiqa · Stack: Node.js + Express · Topshiriladi: Render havolasi + GitHub repo

---

📖 Vazifa sharti

Kinoteatr uchun backend yozasiz. Foydalanuvchi ro'yxatdan o'tadi, filmlar va seanslarni ko'radi, seansdagi bo'sh joyni band qiladi. Bitta joyni ikki kishi band qila olmaydi. Band qilishni faqat uni qilgan odam bekor qila oladi.

Ma'lumotlar bazasi shart emas: hamma narsa xotiradagi massivlarda saqlanadi.

---

1️⃣ Auth: JWT (15 daqiqa)

┌────────┬────────────────┬──────────────────────────────────────────────────────────┐
│ Method │      URL       │                          Tavsif                          │
├────────┼────────────────┼──────────────────────────────────────────────────────────┤
│ POST   │ /auth/register │ { name, email, password }, parol bcrypt bilan hashlanadi │
├────────┼────────────────┼──────────────────────────────────────────────────────────┤
│ POST   │ /auth/login    │ { email, password } kiritiladi, { token } qaytadi        │
├────────┼────────────────┼──────────────────────────────────────────────────────────┤
│ GET    │ /auth/me       │ 🔒 token talab qilinadi, joriy user qaytadi (parolsiz!)  │
└────────┴────────────────┴──────────────────────────────────────────────────────────┘

Talablar:
- Email band bo'lsa 409 qaytadi
- Login yoki parol xato bo'lsa 401 qaytadi
- authMiddleware alohida faylda yoziladi va Authorization: Bearer <token> headerini o'qiydi
- JWT_SECRET kodda yozilmaydi, .env dan olinadi

---

2️⃣ Filmlar va seanslar (10 daqiqa)

Server ishga tushganda kamida 3 ta film va 4 ta seans (seed data) bo'lsin.

// seans namunasi
{ id: 1, movieId: 2, time: "2026-10-01T18:00", hall: "A", rows: 5, seatsPerRow: 8 }

┌────────┬─────────────────────────────────────┬───────────────────────────────────────────────────────────┐
│ Method │                 URL                 │                          Tavsif                           │
├────────┼─────────────────────────────────────┼───────────────────────────────────────────────────────────┤
│ GET    │ /movies?genre=action&page=1&limit=2 │ Filter va pagination qo'llanadi                           │
├────────┼─────────────────────────────────────┼───────────────────────────────────────────────────────────┤
│ GET    │ /movies/:id                         │ Film ma'lumoti va uning seanslari, film topilmasa 404     │
├────────┼─────────────────────────────────────┼───────────────────────────────────────────────────────────┤
│ GET    │ /sessions/:id/seats                 │ Joylar xaritasi: har bir joyning taken: true/false holati │
└────────┴─────────────────────────────────────┴───────────────────────────────────────────────────────────┘

Pagination javobi shu formatda bo'lsin:
{ "data": [...], "page": 1, "limit": 2, "total": 3, "totalPages": 2 }

---

3️⃣ Band qilish: asosiy mantiq (15 daqiqa) 🔥

┌────────┬───────────────┬──────────────────────────────┐
│ Method │      URL      │            Tavsif            │
├────────┼───────────────┼──────────────────────────────┤
│ POST   │ /bookings     │ 🔒 { sessionId, row, seat }  │
├────────┼───────────────┼──────────────────────────────┤
│ GET    │ /bookings/my  │ 🔒 faqat o'zimning bandlarim │
├────────┼───────────────┼──────────────────────────────┤
│ DELETE │ /bookings/:id │ 🔒 bandni bekor qilish       │
└────────┴───────────────┴──────────────────────────────┘

Qoidalar (eng muhim qismi):
- row yoki seat zal chegarasidan tashqarida bo'lsa (masalan, 5 qatorli zalda 9-qator so'ralsa) 400
- Joy allaqachon band bo'lsa 409 { "error": "Bu joy band" }
- Seans topilmasa 404
- Birovning bandini o'chirmoqchi bo'lsa 403
- Bitta user bitta seansda 4 tadan ortiq joy band qila olmaydi, oshsa 400

---

4️⃣ Swagger (10 daqiqa)

- /api-docs manzilida ochiladi
- Barcha endpointlar hujjatlashtirilgan bo'ladi
- bearerAuth security scheme qo'shiladi: Swagger'dagi "Authorize" tugmasi orqali token kiritib 🔒 endpointlarni sinab ko'rish mumkin bo'lsin
- Kamida bitta endpoint uchun 400/401/409 javob namunalari yozilgan bo'lsin

---5️⃣ Render'ga deploy (10 daqiqa)

- PORT va JWT_SECRET qiymatlari Render'da Environment Variables orqali beriladi
- package.json ichida "start": "node src/index.js" bo'lsin
- Deploydan keyin Swagger'ni Render havolasi orqali ochib, to'liq sinov stsenariysini bajaring

---

✅ Sinov stsenariysi (o'quvchi o'zi tekshiradi)

1. Ali ro'yxatdan o'tadi va login qiladi
2. Ali 1-seansda 3-qator 5-joyni band qiladi: 201
3. Vali ro'yxatdan o'tadi va o'sha joyni band qilmoqchi bo'ladi: 409
4. Vali Alining bandini o'chirmoqchi bo'ladi: 403
5. Ali o'z bandini o'chiradi, keyin Vali o'sha joyni band qiladi: 201
6. /sessions/1/seats so'rovida o'sha joy taken: true bo'lib ko'rinadi

---

📁 Kutilgan papka tuzilmasi

src/
  index.js
  data/db.js          ← massivlar va seed data
  middleware/auth.js
  routes/auth.js
  routes/movies.js
  routes/bookings.js
  swagger.js
.env.example

---

⭐️ Bonus (tez tugatganlar uchun)

- Rate limit: /auth/login uchun daqiqasiga 5 ta urinish
- Admin roli: POST /movies endpointi faqat role: "admin" bo'lgan userga ochiq, boshqalarga 403
- Ma'lumotlarni massiv o'rniga MongoDB Atlasda saqlash
- GET /sessions/:id/seats?format=map so'rovi joylarni ASCII xarita ko'rinishida qaytaradi ([ ][X][ ]...)

---

🧮 Baholash (100 ball)

┌───────────────────────────────────────────┬──────┐
│                   Qism                    │ Ball │
├───────────────────────────────────────────┼──────┤
│ Auth (bcrypt, JWT, middleware, .env)      │ 20   │
├───────────────────────────────────────────┼──────┤
│ Filmlar: filter va pagination             │ 15   │
├───────────────────────────────────────────┼──────┤
│ Booking mantiqi (409 / 403 / 400 / limit) │ 30   │
├───────────────────────────────────────────┼──────┤
│ Swagger va bearerAuth                     │ 15   │
├───────────────────────────────────────────┼──────┤
│ Render deploy ishlaydi                    │ 15   │
├───────────────────────────────────────────┼──────┤
│ Kod tuzilmasi va toza status kodlar       │ 5    │
└───────────────────────────────────────────┴──────┘

---

Topshiriqning eng qiyin qismi 3-bo'lim (booking qoidalari). O'quvchilar u yerda status kodlarni to'g'ri ajratishni o'rganadi. Agar bir soat ko'plik qilsa, 4 ta joy limitini bonusga o'tkazib yuborish mumkin.