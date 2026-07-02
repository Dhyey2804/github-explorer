# Task 6: API Integration Project — GitHub Explorer

A premium GitHub profile explorer built with **HTML**, **CSS**, and **JavaScript (Fetch API)**.

## Features

- **GitHub User Search** — Search any GitHub user by username
- **Profile Display** — View user avatar, name, bio, location, company, and join date
- **Repository Listing** — Browse user's repositories sorted by most recently updated
- **Dynamic Data** — All data fetched live from GitHub's public REST API
- **Loading State** — Animated spinner while data is being fetched
- **Error Handling** — User-friendly error messages for 404, rate limiting, and network issues
- **Quick Search** — Click pre-loaded chips to quickly explore popular GitHub users
- **Repo Details** — Language colors, star counts, forks, topics, and update times

## Tech Stack

- HTML5 (Semantic Structure)
- CSS3 (Glassmorphism, Animations, Custom Properties)
- Vanilla JavaScript (ES6+, Fetch API, Async/Await)
- GitHub REST API (No API key required)

## API Used

- **GitHub REST API v3**
  - `GET /users/{username}` — User profile
  - `GET /users/{username}/repos` — User repositories

No API key or authentication required for public data.

## Design

- Premium dark theme with purple/blue gradients
- Glassmorphism glass cards with backdrop blur
- Smooth micro-animations and hover effects
- Staggered card entry animations
- Fully responsive layout (mobile & desktop)
- Google Fonts: Inter & Outfit

## How to Run

1. Open `index.html` in any modern web browser
2. Type a GitHub username and hit Search
3. Explore the profile and repositories!

## Screenshot

Open `index.html` in your browser to see the live app.
