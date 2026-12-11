const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const Session = require("../models/Session");

// Seed data: inserted into MongoDB only when the collections are empty

const movies = [
  {
    id: 1,
    title: "Inception",
    genre: "action",
    duration: 148,
    rating: 8.8,
    poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80",
    description: "Dom Kobb - tushlar olamiga kirib, boshqalarning ongidan maxfiy sirlarni o'g'irlovchi professional o'g'ri. Endi unga eng qiyin vazifa - ong tubiga yangi g'oyani joylashtirish yuklatildi."
  },
  {
    id: 2,
    title: "The Dark Knight",
    genre: "action",
    duration: 152,
    rating: 9.0,
    poster: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1200&auto=format&fit=crop&q=80",
    description: "Betmen Gotem shahrini dahshatli tartibsizlikka solgan Joker ismli sirli va xavfli jinoyatchiga qarshi kurashadi. Yovuzlik va adolat o'rtasidagi shiddatli to'qnashuv."
  },
  {
    id: 3,
    title: "Interstellar",
    genre: "sci-fi",
    duration: 169,
    rating: 8.7,
    poster: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=80",
    description: "Insoniyat Yer yuzida halokat yoqasida qolganda, bir guruh fazogirlar yangi yashash sayyorasini topish maqsadida fazoviy tuynuk orqali noma'lum koinot qa'riga sayohat qiladilar."
  },
  {
    id: 4,
    title: "Spider-Man: Brand New Day",
    genre: "action",
    duration: 145,
    rating: 8.8,
    poster: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1604200213928-ba3cf4fc8436?w=1200&auto=format&fit=crop&q=80",
    description: "Marvel olamining eng so‘nggi va katta kassaga ega bo‘lgan fantastik jangari filmi. Piter Parker o'zining yangi hayot sahifasini ochadi va Nyu-York ko'chalarida yangi tahdidlarga qarshi kurashadi."
  },
  {
    id: 5,
    title: "The Odyssey",
    genre: "adventure",
    duration: 165,
    rating: 9.1,
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80",
    description: "Rejissyor Kristofer Nolan tomonidan suratga olingan eng ko‘p muhokama qilinayotgan sarguzasht film. Qadimgi afsonalar va epik sayohatning zamonaviy vizual talqini."
  },
  {
    id: 6,
    title: "Toy Story 5",
    genre: "animation",
    duration: 100,
    rating: 8.4,
    poster: "https://m.media-amazon.com/images/S/pv-target-images/5fae7e63fc0a7efe02eded1a4c27ee862f245f2489bbdd168008a1e7c61f8c7e.jpg",
    backdrop: "https://m.media-amazon.com/images/S/pv-target-images/5fae7e63fc0a7efe02eded1a4c27ee862f245f2489bbdd168008a1e7c61f8c7e.jpg",
    description: "Sevimli animatsion franshizaning yangi va qiziqarli davomi. O'yinchoqlar zamonaviy texnologiyalar va gadjetlar davrida bolalar qalbidan joy olish uchun yangi sarguzashtlarga duch kelishadi."
  },
  {
    id: 7,
    title: "The Super Mario Galaxy Movie",
    genre: "animation",
    duration: 98,
    rating: 8.3,
    poster: "https://images.unsplash.com/photo-1612404730960-5c21517ad37c?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&auto=format&fit=crop&q=80",
    description: "Katta ekranlarni zabt etgan yorqin va sarguzashtlarga boy animatsion film. Mario va uning sadoqatli do'stlari galaktika bo'ylab malika Pichni qutqarish uchun g'aroyib sayohatga chiqishadi."
  },
  {
    id: 8,
    title: "Michael",
    genre: "drama",
    duration: 155,
    rating: 8.9,
    poster: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80",
    description: "Mashhur san'atkor hayotiga bag'ishlangan ta'sirli biografik drama. Musiqa afsonasining ijodiy cho'qqilari, ichki kechinmalari va butun dunyo madaniyatini o'zgartirgan afsonaviy chiqishlari."
  },
  {
    id: 9,
    title: "Project Hail Mary",
    genre: "sci-fi",
    duration: 148,
    rating: 8.7,
    poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80",
    description: "Kosmik mavzudagi qiziqarli ilmiy-fantastik triller. Omon qolgan yagona olim koinotning uzoq nuqtasida Yer sayyorasini muqarrar muzlash va qorong'ilikdan qutqarish sirini topishi shart."
  },
  {
    id: 10,
    title: "The Devil Wears Prada 2",
    genre: "comedy",
    duration: 116,
    rating: 8.2,
    poster: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&auto=format&fit=crop&q=80",
    backdrop: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200&auto=format&fit=crop&q=80",
    description: "Ommabop komediya-dramaning uzoq kutilgan ikkinchi qismi. Yuqori moda dunyosida raqamli media inqilobi davrida o'z mavqeini saqlab qolish uchun kurashayotgan qahramonlarning kulgili va o'ychan hayoti."
  }
];

const sessions = [
  { id: 1, movieId: 1, time: "2026-10-04T15:00", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 2, movieId: 1, time: "2026-10-04T21:00", hall: "B", rows: 6, seatsPerRow: 10 },
  { id: 3, movieId: 2, time: "2026-10-04T18:00", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 4, movieId: 3, time: "2026-10-04T20:30", hall: "C", rows: 4, seatsPerRow: 6 },
  { id: 5, movieId: 4, time: "2026-10-04T17:30", hall: "IMAX", rows: 6, seatsPerRow: 10 },
  { id: 6, movieId: 4, time: "2026-10-04T21:30", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 7, movieId: 5, time: "2026-10-05T16:00", hall: "IMAX", rows: 6, seatsPerRow: 10 },
  { id: 8, movieId: 5, time: "2026-10-05T20:00", hall: "B", rows: 6, seatsPerRow: 10 },
  { id: 9, movieId: 6, time: "2026-10-05T11:00", hall: "C", rows: 5, seatsPerRow: 8 },
  { id: 10, movieId: 6, time: "2026-10-05T14:00", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 11, movieId: 7, time: "2026-10-05T13:00", hall: "B", rows: 6, seatsPerRow: 10 },
  { id: 12, movieId: 7, time: "2026-10-05T16:30", hall: "C", rows: 5, seatsPerRow: 8 },
  { id: 13, movieId: 8, time: "2026-10-06T19:00", hall: "VIP", rows: 4, seatsPerRow: 6 },
  { id: 14, movieId: 8, time: "2026-10-06T22:00", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 15, movieId: 9, time: "2026-10-06T18:30", hall: "IMAX", rows: 6, seatsPerRow: 10 },
  { id: 16, movieId: 9, time: "2026-10-06T21:45", hall: "B", rows: 6, seatsPerRow: 10 },
  { id: 17, movieId: 10, time: "2026-10-07T17:00", hall: "A", rows: 5, seatsPerRow: 8 },
  { id: 18, movieId: 10, time: "2026-10-07T20:15", hall: "C", rows: 4, seatsPerRow: 6 }
];

async function seed() {
  if ((await Movie.countDocuments()) === 0) {
    await Movie.insertMany(movies);
    console.log(`Seed: ${movies.length} ta film qo'shildi`);
  }
  if ((await Session.countDocuments()) === 0) {
    await Session.insertMany(sessions);
    console.log(`Seed: ${sessions.length} ta seans qo'shildi`);
  }
}

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI .env faylida berilmagan");
  }
  try {
    await mongoose.connect(uri);
  } catch (err) {
    // Some local setups (VPN / local DNS proxy on 127.0.0.1) can't resolve the
    // SRV record of a mongodb+srv:// URI. Retry once using public DNS servers.
    if (!String(err.message).includes("querySrv")) throw err;
    console.warn("SRV DNS so'rovi o'tmadi, ochiq DNS (8.8.8.8, 1.1.1.1) bilan qayta urinilmoqda...");
    require("dns").setServers(["8.8.8.8", "1.1.1.1"]);
    await mongoose.connect(uri);
  }
  console.log("MongoDB ulandi");
  await seed();
}

module.exports = { connectDB, movies, sessions };