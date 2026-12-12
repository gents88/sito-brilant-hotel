# 🏨 Hotel Brilant - Web Application

> Applicazione web completa per **Hotel Brilant**, un'attività che gestisce hotel e ristorante con sistema avanzato di prenotazioni e dashboard admin.

---

## 🎯 Panoramica Progetto

Hotel Brilant è una SPA (Single Page Application) production-ready con:
- **Frontend** completo con design luxury responsive
- **Multi-lingua** (5 lingue: IT, EN, ES, FR, SQ)
- **Sistema di prenotazione** hotel con verifica disponibilità
- **Prenotazione tavoli** ristorante
- **Dashboard admin** con analytics e gestione completa
- **Autenticazione** utenti con ruoli (admin/user)

---

## ✅ Funzionalità Completate

### 🏠 Home Page
- Hero section con immagine di sfondo
- Sezione welcome e servizi
- Preview camere (3 card dinamiche)
- Preview ristorante con gallery
- Testimonial degli ospiti
- CTA call-to-action

### 🏨 Hotel
- Lista camere con filtri per tipo (Standard, Superior, Deluxe, Suite, Presidential)
- Dettaglio camera con galleria immagini
- Verifica disponibilità in tempo reale
- Calcolo prezzo automatico
- Servizi/amenities per camera

### 🍝 Ristorante
- Menu completo con filtri per categoria
- Galleria fotografica
- Form prenotazione tavolo
- Info orari e contatti

### 📅 Sistema Prenotazione (3 step)
1. **Selezione date e camera** con verifica disponibilità
2. **Dati personali** (pre-compilati se loggato)
3. **Riepilogo e conferma**

### 🔐 Autenticazione
- Login con credenziali
- Registrazione nuovo utente
- Sessione persistente (localStorage)
- Ruoli: admin e user

### 📊 Admin Dashboard
- **Analytics**: Statistiche totali, grafici prenotazioni, ricavi
- **Prenotazioni Hotel**: Conferma/Cancella/Rispondi
- **Prenotazioni Ristorante**: Conferma/Cancella/Rispondi
- **Gestione Camere**: CRUD completo (aggiungi/modifica/elimina)
- **Gestione Menu**: CRUD completo (aggiungi/modifica/elimina)

### 🌍 Multi-lingua
- Italiano 🇮🇹 (default)
- English 🇬🇧
- Español 🇪🇸
- Français 🇫🇷
- Shqip 🇦🇱

---

## 🗂️ URI e Navigazione

| Route | Descrizione |
|-------|------------|
| `#/` | Home page |
| `#/hotel` | Lista camere con filtri |
| `#/hotel/:id` | Dettaglio camera singola |
| `#/restaurant` | Menu, gallery, prenotazione tavolo |
| `#/booking` | Sistema prenotazione 3-step |
| `#/booking?room=ID&checkIn=DATE&checkOut=DATE` | Prenotazione pre-compilata |
| `#/login` | Login utente |
| `#/signup` | Registrazione |
| `#/admin` | Dashboard admin (protetta) |
| `#/my-bookings` | Le mie prenotazioni (protetta) |

---

## 🔑 Utente admin

Non ci sono credenziali predefinite. Crea l'admin con lo script di seed:

```bash
ADMIN_EMAIL=tua@email.it ADMIN_PASSWORD='una-password-lunga' node hotel-backend/scripts/seed.js
```

Senza `ADMIN_PASSWORD` ne viene generata una casuale e stampata una sola volta.

-------|-------|----------|
| **Admin** | admin@hotelbrilant.com | admin123 |
| **User** | guest@example.com | guest123 |

---

## 🏗️ Struttura File

```
index.html                  # SPA entry point
css/
  └── style.css             # Design system completo (42KB)
js/
  ├── i18n.js               # Engine internazionalizzazione
  ├── api.js                # Servizio API RESTful
  ├── auth.js               # Servizio autenticazione
  ├── router.js             # Hash-based SPA router
  ├── app.js                # Inizializzazione app
  └── pages/
      ├── home.js           # Pagina home
      ├── hotel.js          # Hotel listing & dettaglio
      ├── restaurant.js     # Menu & prenotazione tavolo
      ├── booking.js        # Sistema prenotazione 3-step
      ├── auth.js           # Login & registrazione
      └── admin.js          # Dashboard admin completo
i18n/
  ├── it.json               # Italiano
  ├── en.json               # English
  ├── es.json               # Español
  ├── fr.json               # Français
  └── sq.json               # Shqip
```

---

## 📊 Modello Dati

### Users
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| email | text | Email utente |
| password | text | Password |
| name | text | Nome completo |
| role | text | admin / user |
| phone | text | Telefono |

### Rooms
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| name | text | Nome camera |
| type | text | standard/superior/deluxe/suite/presidential |
| pricePerNight | number | Prezzo per notte (€) |
| capacity | number | Max ospiti |
| size | number | Dimensione (m²) |
| images | array | URL immagini |
| services | array | Servizi/amenities |
| description | rich_text | Descrizione (multi-lingua) |
| available | bool | Attiva/disattiva |

### Bookings
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| roomId | text | ID camera |
| roomName | text | Nome camera snapshot |
| userName | text | Nome ospite |
| userEmail | text | Email ospite |
| checkIn | text | Data check-in |
| checkOut | text | Data check-out |
| guests | number | Numero ospiti |
| totalPrice | number | Prezzo totale (€) |
| status | text | pending/confirmed/cancelled |
| notes | rich_text | Note ospite |
| adminResponse | rich_text | Risposta admin |

### Restaurant Reservations
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| name | text | Nome ospite |
| email | text | Email |
| phone | text | Telefono |
| date | text | Data prenotazione |
| time | text | Ora |
| guests | number | Numero persone |
| status | text | pending/confirmed/cancelled |
| message | rich_text | Messaggio ospite |
| adminResponse | rich_text | Risposta admin |

### Menu
| Campo | Tipo | Descrizione |
|-------|------|-------------|
| name | text | Nome piatto (IT) |
| nameEn | text | Nome piatto (EN) |
| category | text | antipasti/primi/secondi/dolci/bevande |
| price | number | Prezzo (€) |
| description | text | Descrizione (IT) |
| descriptionEn | text | Descrizione (EN) |
| image | text | URL immagine |
| available | bool | Disponibile |
| featured | bool | In evidenza |

---

## 🛠️ Tech Stack

- **HTML5** - Struttura semantica
- **CSS3** - Design system custom con variabili CSS
- **JavaScript ES6+** - SPA puro senza framework
- **Chart.js 4** - Grafici dashboard admin
- **Font Awesome 6** - Icone
- **Google Fonts** - Playfair Display, Inter, Cormorant Garamond
- **RESTful Table API** - Persistenza dati

---

## 📱 Design

- **Mobile-first** responsive design
- **Luxury hotel** aesthetic con palette blu navy / oro
- **Animazioni** fluide (CSS transitions + keyframes)
- **Loading screen** con brand identity
- **Toast notifications** per feedback utente
- **Modal system** per form admin

---

## 🔧 Booking Logic

```
Disponibilità camera:
Camera NON disponibile se: checkIn < existingCheckOut AND checkOut > existingCheckIn

Calcolo prezzo:
totalPrice = nights * pricePerNight
nights = (checkOut - checkIn) in giorni
```

---

## 🚀 Prossimi Passi Consigliati

1. **Backend reale** - Implementare NestJS + MongoDB come da specifica
2. **JWT Auth** - Sostituire auth client-side con JWT server-side
3. **Email notifiche** - Integrazione servizio email
4. **Upload immagini** - Integrazione Cloudinary
5. **Pagamenti** - Integrazione Stripe
6. **WebSocket** - Aggiornamenti real-time
7. **Docker** - Containerizzazione per deploy
8. **Test E2E** - Cypress o Playwright testing

---

## � Full-Stack Setup (NestJS + Angular 21)

### Prerequisites
- **Node.js** ≥ 20, **npm** ≥ 10
- **MongoDB** ≥ 7 (local or Atlas)
- **Groq API Key** — [console.groq.com](https://console.groq.com)

### Backend

```bash
cd hotel-backend
npm install
cp .env.example .env   # then edit with your values
npm run start:dev      # → http://localhost:3000
```

Key `.env` variables:

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Strong random secret |
| `GROQ_API_KEY` | Groq API key |

### Frontend

```bash
cd hotel-frontend
npm install
npm start              # → http://localhost:4200
```

### First Admin User

After registering, set role via MongoDB shell:

```js
db.users.updateOne({ email: 'your@email.com' }, { $set: { role: 'admin' } })
```

---

## �📄 Licenza

© 2026 Hotel Brilant. Tutti i diritti riservati.
