/**
 * Seed del database: utente admin, camere e piatti con foto.
 *
 * Uso:
 *   node scripts/seed.js [mongoUri]
 *
 * Se non passi l'URI, lo script lo legge dal log del backend
 * (/tmp/hotel-backend.log — necessario col DB in-memory, la porta cambia
 * a ogni riavvio) e in ultima istanza prova mongodb://localhost:27017/hotel-brilant.
 */
const fs = require('fs');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

function resolveUri() {
  if (process.argv[2]) return process.argv[2];
  try {
    const log = fs.readFileSync('/tmp/hotel-backend.log', 'utf8');
    const matches = [...log.matchAll(/Using in-memory MongoDB at (mongodb:\/\/\S+)/g)];
    if (matches.length) return matches[matches.length - 1][1];
  } catch {}
  return 'mongodb://localhost:27017/hotel-brilant';
}

// Le credenziali dell'admin NON sono scritte nel codice: si passano con
// ADMIN_EMAIL e ADMIN_PASSWORD. Senza password ne viene generata una casuale
// e stampata una sola volta a fine script.
const GENERATED_PASSWORD = !process.env.ADMIN_PASSWORD;
const ADMIN = {
  name: 'Admin',
  email: process.env.ADMIN_EMAIL || 'admin@hotelbrilant.com',
  password: process.env.ADMIN_PASSWORD || require('crypto').randomBytes(12).toString('base64url'),
};

const unsplash = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const ROOMS = [
  {
    name: 'Camera Singola Classic',
    description:
      'Camera singola accogliente con vista sul giardino, ideale per viaggiatori solitari. Letto singolo, scrivania e bagno privato.',
    pricePerNight: 55,
    capacity: 1,
    type: 'single',
    roomNumber: 1,
    rating: 4.2,
    amenities: ['WiFi', 'Aria condizionata', 'TV', 'Bagno privato'],
    images: [
      unsplash('photo-1631049307264-da0ec9d70304'),
      unsplash('photo-1505693416388-ac5ce068fe85'),
    ],
  },
  {
    name: 'Camera Doppia Comfort',
    description:
      'Spaziosa camera doppia con letto matrimoniale king-size e balcone privato con vista sulla città.',
    pricePerNight: 85,
    capacity: 2,
    type: 'double',
    roomNumber: 2,
    rating: 4.5,
    amenities: ['WiFi', 'Aria condizionata', 'TV', 'Minibar', 'Balcone'],
    images: [
      unsplash('photo-1590490360182-c33d57733427'),
      unsplash('photo-1611892440504-42a792e24d32'),
    ],
  },
  {
    name: 'Camera Doppia Vista Mare',
    description:
      'Camera doppia elegante con vista panoramica sul mare, colazione in camera inclusa.',
    pricePerNight: 110,
    capacity: 2,
    type: 'double',
    roomNumber: 3,
    rating: 4.7,
    amenities: ['WiFi', 'Aria condizionata', 'TV', 'Minibar', 'Vista mare', 'Colazione inclusa'],
    images: [
      unsplash('photo-1618773928121-c32242e63f39'),
      unsplash('photo-1584132967334-10e028bd69f7'),
    ],
  },
  {
    name: 'Suite Executive',
    description:
      'Suite di lusso con salotto separato, vasca idromassaggio e terrazza privata di 20 mq.',
    pricePerNight: 180,
    capacity: 3,
    type: 'suite',
    roomNumber: 4,
    rating: 4.9,
    amenities: ['WiFi', 'Aria condizionata', 'Smart TV', 'Minibar', 'Jacuzzi', 'Terrazza', 'Room service 24h'],
    images: [
      unsplash('photo-1582719478250-c89cae4dc85b'),
      unsplash('photo-1591088398332-8a7791972843'),
    ],
  },
  {
    name: 'Camera Deluxe Panorama',
    description:
      'Camera deluxe all\'ultimo piano con vetrate a tutta parete e vista panoramica a 180 gradi.',
    pricePerNight: 150,
    capacity: 2,
    type: 'deluxe',
    roomNumber: 5,
    rating: 4.8,
    amenities: ['WiFi', 'Aria condizionata', 'Smart TV', 'Minibar', 'Macchina caffè', 'Vista panoramica'],
    images: [
      unsplash('photo-1560448204-e02f11c3d0e2'),
      unsplash('photo-1595576508898-0ad5c879a061'),
    ],
  },
  {
    name: 'Camera Familiare',
    description:
      'Ampia camera familiare con letto matrimoniale e due letti singoli, perfetta per famiglie fino a 4 persone.',
    pricePerNight: 130,
    capacity: 4,
    type: 'family',
    roomNumber: 6,
    rating: 4.6,
    amenities: ['WiFi', 'Aria condizionata', 'TV', 'Minibar', 'Culla su richiesta', 'Giochi per bambini'],
    images: [
      unsplash('photo-1566665797739-1674de7a421a'),
      unsplash('photo-1598928506311-c55ded91a20c'),
    ],
  },
];

const MENU_ITEMS = [
  {
    name: 'Bruschette al Pomodoro',
    description: 'Pane tostato con pomodorini freschi, basilico e olio extravergine d\'oliva.',
    price: 7,
    category: 'antipasto',
    allergens: ['glutine'],
    isVegetarian: true,
    isVegan: true,
    image: unsplash('photo-1572695157366-5e585ab2b69f'),
  },
  {
    name: 'Tagliere di Salumi e Formaggi',
    description: 'Selezione di salumi locali e formaggi stagionati con miele e confetture.',
    price: 14,
    category: 'antipasto',
    allergens: ['latte'],
    image: unsplash('photo-1541529086526-db283c563270'),
  },
  {
    name: 'Spaghetti alle Vongole',
    description: 'Spaghetti con vongole veraci, aglio, prezzemolo e vino bianco.',
    price: 16,
    category: 'primo',
    allergens: ['glutine', 'molluschi'],
    image: unsplash('photo-1563379926898-05f4575a45d8'),
  },
  {
    name: 'Risotto ai Funghi Porcini',
    description: 'Risotto cremoso con funghi porcini freschi e parmigiano reggiano.',
    price: 15,
    category: 'primo',
    allergens: ['latte'],
    isVegetarian: true,
    image: unsplash('photo-1476124369491-e7addf5db371'),
  },
  {
    name: 'Branzino alla Griglia',
    description: 'Filetto di branzino grigliato con verdure di stagione e salsa al limone.',
    price: 22,
    category: 'secondo',
    allergens: ['pesce'],
    image: unsplash('photo-1519708227418-c8fd9a32b7a2'),
  },
  {
    name: 'Filetto di Manzo',
    description: 'Filetto di manzo alla brace con patate arrosto e riduzione al vino rosso.',
    price: 26,
    category: 'secondo',
    allergens: [],
    image: unsplash('photo-1600891964092-4316c288032e'),
  },
  {
    name: 'Tiramisù della Casa',
    description: 'Classico tiramisù con savoiardi, mascarpone e caffè espresso.',
    price: 8,
    category: 'dolce',
    allergens: ['glutine', 'uova', 'latte'],
    isVegetarian: true,
    image: unsplash('photo-1571877227200-a0d98ea607e9'),
  },
  {
    name: 'Panna Cotta ai Frutti di Bosco',
    description: 'Panna cotta vellutata con coulis di frutti di bosco freschi.',
    price: 7,
    category: 'dolce',
    allergens: ['latte'],
    isVegetarian: true,
    image: unsplash('photo-1488477181946-6428a0291777'),
  },
  {
    name: 'Acqua Minerale 75cl',
    description: 'Acqua minerale naturale o frizzante.',
    price: 3,
    category: 'bevande',
    allergens: [],
    isVegan: true,
    image: unsplash('photo-1548839140-29a749e1cf4d'),
  },
  {
    name: 'Vino Rosso della Casa',
    description: 'Bottiglia di vino rosso locale, corposo e armonico.',
    price: 18,
    category: 'vino',
    allergens: ['solfiti'],
    isVegan: true,
    image: unsplash('photo-1510812431401-41d2bd2722f3'),
  },
];

async function main() {
  const uri = resolveUri();
  console.log(`Connessione a ${uri} ...`);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;

  // Admin (upsert: rilanciare lo script non crea duplicati)
  const hashed = await bcrypt.hash(ADMIN.password, 12);
  await db.collection('users').updateOne(
    { email: ADMIN.email },
    {
      $set: {
        name: ADMIN.name,
        email: ADMIN.email,
        password: hashed,
        role: 'admin',
        isActive: true,
        provider: 'local',
        providerId: null,
        avatar: null,
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
  console.log(`✓ Admin: ${ADMIN.email}`);
  if (GENERATED_PASSWORD) console.log(`  Password generata (salvala ora, non verrà più mostrata): ${ADMIN.password}`);

  for (const room of ROOMS) {
    await db.collection('rooms').updateOne(
      { name: room.name },
      {
        $set: { ...room, isAvailable: true, isActive: true, updatedAt: new Date() },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true },
    );
  }
  console.log(`✓ ${ROOMS.length} camere`);

  for (const item of MENU_ITEMS) {
    await db.collection('menuitems').updateOne(
      { name: item.name },
      {
        $set: {
          isVegetarian: false,
          isVegan: false,
          ...item,
          isAvailable: true,
          updatedAt: new Date(),
        },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true },
    );
  }
  console.log(`✓ ${MENU_ITEMS.length} piatti`);

  await mongoose.disconnect();
  console.log('Seed completato.');
}

main().catch((err) => {
  console.error('Seed fallito:', err.message);
  process.exit(1);
});
