# KnightMoves – Chess Homepage (inspired by Chess.com)

A responsive, minimal chess homepage built with **HTML, CSS and JavaScript only** (no templates, frameworks or site builders). The name, logo and icons are original SVGs; Chess.com is used only as an educational reference.

## Layout
- Slim top navigation: logo, links, Log In / Sign Up, mobile hamburger menu
- Hero as a three-column app layout:
  - **Left panel – game settings:** time control, play as, board theme, coordinates toggle, Play Now
  - **Centre – board:** heading, tagline, playable chessboard with clocks
  - **Right panel – login & account:** log in / sign up form; after login it shows username, rating, games started and moves played, with a Log out button
- Features section (Play Online, Puzzles, Lessons, Tournaments), call-to-action, footer with links, social icons and copyright

## JavaScript features
1. Mobile menu toggle
2. Game settings (time, colour, theme, coordinates) that change the board live
3. Play Now: starts a game with countdown clocks for the side to move
4. Playable board: click a piece, then a square (pass-and-play, moves are not checked for legality)
5. Login / Sign Up with validation; account saved in `localStorage` (demo only, no server)
6. Toast messages for buttons and feature cards


## Folder structure

├── index.html
├── css/style.css
├── js/script.js
└── README.md

