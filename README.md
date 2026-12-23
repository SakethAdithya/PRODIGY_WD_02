# Stopwatch Web Application

A clean, responsive, and high-precision stopwatch web application built with **HTML**, **CSS**, and **JavaScript**.

## Features

- **High-Precision Timing**: Uses `performance.now()` and `requestAnimationFrame` to prevent timer drift and deliver smooth millisecond updates.
- **Core Controls**: Start, Pause, Resume, Reset, and Record Laps with clear button states.
- **Lap Tracking**: Displays lap number, individual lap duration, and cumulative total time, automatically highlighting the fastest and slowest laps.
- **Keyboard Shortcuts**:
  - `Space` — Start / Pause
  - `L` — Record Lap
  - `R` — Reset Stopwatch

## Project Structure

```text
.
├── .gitignore
├── README.md
├── index.html
└── src/
    ├── css/
    │   └── styles.css
    └── js/
        └── app.js
```

## Getting Started

1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser.
