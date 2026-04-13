# CityBus — Smart Public Transport Tracking System

A modern, Rapido-style public transport tracking web application built with React, TypeScript, Vite, Leaflet, and Tailwind CSS.

## Features

- **Home Page** — Search buses by From/To location with quick-pick routes
- **Bus List Page** — Filter buses by number or departure time; save routes
- **Bus Details Page** — Full route timeline + Leaflet map with real-time simulated GPS tracking
- **Admin Panel** — Add/remove buses, manage the network (login: admin / admin123)
- **Passenger Panel** — Saved routes, trip history, live bus network
- **Role-based Auth** — Admin and Passenger roles with localStorage persistence
- **Responsive UI** — Works on mobile and desktop

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or pnpm

### Installation

```bash
# Clone or extract this project folder, then:
npm install
# or
pnpm install
```

### Run Locally

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Login Credentials

| Role      | Username | Password  |
|-----------|----------|-----------|
| Admin     | admin    | admin123  |
| Passenger | any name | user123   |

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** — build tool
- **Tailwind CSS v4** — styling
- **Leaflet** + **react-leaflet** — interactive maps
- **Wouter** — client-side routing
- **date-fns** — date formatting
- **localStorage** — persistence (no backend needed)

## Project Structure

```
src/
├── context/
│   ├── AuthContext.tsx     # Login, logout, role management
│   └── DataContext.tsx     # Bus data, saved routes, trip history
├── data/
│   └── transit.ts          # Static bus routes, stops, coordinates
├── components/
│   ├── Navbar.tsx
│   └── ui/                 # Radix UI primitives (toast, tooltip)
├── pages/
│   ├── Home.tsx            # Landing + search
│   ├── BusList.tsx         # Bus results + filters
│   ├── BusDetails.tsx      # Map + stop timeline
│   ├── Login.tsx           # Auth page
│   ├── AdminPanel.tsx      # Admin dashboard
│   └── UserPanel.tsx       # Passenger dashboard
├── App.tsx                 # Routes + providers
├── main.tsx                # Entry point
└── index.css               # Global styles + Tailwind theme
```

## Concept

> This system is designed to use **passenger mobile GPS data** for real-time tracking in low-infrastructure cities. No hardware installation is required on buses — passengers' phones act as trackers.

The GPS simulation in Bus Details updates the bus marker every 100ms (simulating real-time updates every 2–3 seconds) as it interpolates between stops.
