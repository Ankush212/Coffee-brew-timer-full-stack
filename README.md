# Coffee Brew Timer

A responsive single page app for timing coffee brews. Pick a method, and the countdown starts straight away.

**Tech stack:** React 19 · Redux Toolkit · React Router DOM · Lucide React · Vite

## Getting Started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run preview    # preview the build on port 3000
```

## Folder Structure

```
coffee-brew-timer/
├──Screenshots              # Screenshots of the pages
├── index.html              # HTML entry point
├── vite.config.js          # Vite config (React plugin, port 3000)
├── package.json
├── README.md
└── src/
    ├── main.jsx            # Redux Provider, BrowserRouter, Google Fonts, initial theme
    ├── App.jsx             # Layout and routes
    ├── index.css           # All styles (theme variables, responsive layout)
    ├── app/
    │   └── store.js        # Redux store, brewSlice, METHODS, THEMES,
    │                       # formatTime, playChime, localStorage persistence
    ├── pages/
    │   ├── Dashboard.jsx   # Welcome banner, total brews, Timer + brew cards
    │   └── History.jsx     # Saved brews with delete and clear all
    └── components/
        ├── Header.jsx      # Title, status badge, sound/theme toggles, barista name
        ├── Navigation.jsx  # Desktop sidebar / mobile bottom nav
        ├── Timer.jsx       # Countdown logic and SVG circular progress ring
        └── BrewCard.jsx    # Preset method card
```

## Features

### Brew presets
| Method       | Time          | Ratio |
|--------------|---------------|-------|
| Espresso     | 00:30 (30 s)  | 1:2   |
| French Press | 04:00 (240 s) | 1:15  |
| AeroPress    | 02:00 (120 s) | 1:14  |

- Clicking a preset loads it and starts the countdown immediately.
- Each card also shows an example dose (18 g coffee → matching water weight).

### Live countdown timer
- Animated SVG circular progress ring that drains as time runs out.
- Large MM:SS display in the centre of the ring.
- Start, Pause, Resume, Reset and "Brew again" controls.
- When the countdown ends, a three-note chime plays through the Web Audio API (if sound is on) and the brew is saved to History.
- Leaving the Dashboard pauses a running brew.

### Brew history
- Every finished brew is logged with its method, time, ratio and date.
- Delete a single entry, or clear everything (with a confirmation prompt).
- Saved in the browser's `localStorage` under the key `coffee_history`.

### Header and settings
- App title and a live **Brewing / Idle** status badge.
- **Sound On/Off** toggle.
- **Light/Dark** theme toggle.
- Editable **Barista name**, used in the dashboard greeting.
- Theme, sound and name are remembered between visits.

### Responsive navigation
- Desktop (768px and wider): sidebar on the left.
- Mobile (below 768px): bottom navigation bar.
- Routes: `/dashboard` and `/history`. Any other path redirects to `/dashboard`.

### Dashboard
- Greeting that changes with the time of day.
- Total Brews counter.
- Timer alongside the grid of preset cards.

## State Management

All app state lives in a single Redux Toolkit slice (`brewSlice` in `src/app/store.js`):

| State         | Purpose                                         |
|---------------|-------------------------------------------------|
| `activeId`    | Currently selected brew method                  |
| `status`      | `idle`, `running`, `paused` or `done`           |
| `remaining`   | Seconds left on the countdown                   |
| `history`     | List of completed brews                         |
| `theme`       | `light` or `dark`                               |
| `soundOn`     | Whether the completion chime is enabled         |
| `baristaName` | Name shown in the header and greeting           |

`history`, `theme`, `soundOn` and `baristaName` are saved to `localStorage` whenever they change.

## Design

Brew Lab style: off-white paper background, black 1px borders, square corners, a thin progress ring with a red-orange accent, and the Space Grotesk typeface. The dark theme uses the same style with inverted colours.

#Homepage
<img width="1916" height="1037" alt="image" src="https://github.com/user-attachments/assets/f0c0713e-5872-4cb1-a2ed-c8c8bd8b6fab" />

#History
<img width="1537" height="972" alt="image" src="https://github.com/user-attachments/assets/acee7bbf-9a6c-40bf-8e73-90e0956ea35e" />
#Timer
<img width="1531" height="981" alt="image" src="https://github.com/user-attachments/assets/cbe883dc-be5c-4e30-8311-37a0d2455035" />

