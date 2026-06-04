const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Statische Dateien servieren (falls Frontend und Backend im selben Ordner liegen)
app.use(express.static(path.join(__dirname)));

// In-Memory Speicher für Demonstrationszwecke
const reservations = [];

// Speisekarte Datenstruktur (Französisch-Mediterraner Fokus)
const menuData = {
  starters: [
    {
      id: 1,
      name: "Coquilles Saint-Jacques",
      description: "Jakobsmuscheln mit sautiertem Fenchel, Safran-Beurre-Blanc und Wildkräutern.",
      price: "28 €"
    },
    {
      id: 2,
      name: "Tartare de Boeuf d'Élite",
      description: "Handgeschnittenes Rinderfilet-Tatar, Trüffel-Emulsion, Wachteleigelb und gepuffter Amarant.",
      price: "26 €"
    },
    {
      id: 3,
      name: "Burrata d'Andria au Figues",
      description: "Cremige Burrata mit karamellisierten Feigen, Parmaschinken-Crisp und altem Aceto Balsamico.",
      price: "22 €"
    }
  ],
  mains: [
    {
      id: 4,
      name: "Filet de Boeuf et Foie Gras",
      description: "Rinderfilet Mignon, glasiertes Foie Gras, Trüffel-Kartoffelpüree und eine tiefe Portweinjus.",
      price: "49 €"
    },
    {
      id: 5,
      name: "Bar de Ligne Rôti",
      description: "Wilder Seebarsch, gegrillter grüner Spargel, Salzzitrone und ein feines Olivenöl-Kräuter-Emulsion.",
      price: "42 €"
    },
    {
      id: 6,
      name: "Risotto aux Cèpes v",
      description: "Cremiges Carnaroli-Risotto mit frischen Steinpilzen, gehobeltem Pecorino und schwarzem Trüffel.",
      price: "34 €"
    }
  ],
  desserts: [
    {
      id: 7,
      name: "Soufflé au Chocolat Noir",
      description: "Warmes Schokoladensoufflé (72% Valrhona), flüssiger Kern, Tahiti-Vanilleeis.",
      price: "18 €"
    },
    {
      id: 8,
      name: "Mille-Feuille Classique",
      description: "Feines Blätterteiggebäck mit Bourbon-Vanillecreme, Himbeer-Gel und Pistazien-Staub.",
      price: "16 €"
    }
  ]
};

// 1. GET: Speisekarte abfragen
app.get('/api/menu', (req, res) => {
  try {
    res.status(200).json(menuData);
  } catch (error) {
    res.status(500).json({ error: "Fehler beim Laden der Speisekarte." });
  }
});

// 2. POST: Reservierung anlegen mit strikter Validierung
app.post('/api/reservation', (req, res) => {
  const { name, email, date, time, guests } = req.body;

  // Validierung: Vollständigkeit der Felder
  if (!name || !email || !date || !time || !guests) {
    return res.status(400).json({ error: "Bitte füllen Sie alle Pflichtfelder aus." });
  }

  // Validierung: E-Mail Format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: "Bitte geben Sie eine gültige E-Mail-Adresse an." });
  }

  // Validierung: Datum darf nicht in der Vergangenheit liegen
  const reservationDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (reservationDate < today) {
    return res.status(400).json({ error: "Das Reservierungsdatum darf nicht in der Vergangenheit liegen." });
  }

  // Validierung: Personenanzahl (1 bis 20)
  const guestsNum = parseInt(guests, 10);
  if (isNaN(guestsNum) || guestsNum < 1 || guestsNum > 20) {
    return res.status(400).json({ error: "Reservierungen sind nur für 1 bis 20 Personen möglich." });
  }

  // Reservierung speichern
  const newReservation = {
    id: reservations.length + 1,
    name,
    email,
    date,
    time,
    guests: guestsNum,
    createdAt: new Date()
  };

  reservations.push(newReservation);
  console.log(`[System] Neue Reservierung registriert:`, newReservation);

  res.status(201).json({
    message: "Ihre Reservierung im Maison Noir wurde erfolgreich entgegengenommen.",
    reservation: newReservation
  });
});

// 3. GET: Alle Reservierungen listen (für den Showcase-Inhaber zur Kontrolle)
app.get('/api/reservations', (req, res) => {
  res.status(200).json(reservations);
});

// Server starten
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  Maison Noir - Backend läuft auf Port: ${PORT}`);
  console.log(`  Endpunkte:`);
  console.log(`  - GET  http://localhost:${PORT}/api/menu`);
  console.log(`  - GET  http://localhost:${PORT}/api/reservations`);
  console.log(`  - POST http://localhost:${PORT}/api/reservation`);
  console.log(`==================================================`);
});