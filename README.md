# Drift

A vibe-based worldbuilding experience. Explore procedurally generated worlds through intuitive gestures and natural curiosity.

## Features

- **Zero friction worldbuilding** - Start with a word, an image, or nothing at all
- **AI-powered generation** - Worlds build themselves using Google's Gemini AI
- **Gesture-driven exploration** - Swipe to explore, tap to discover, ask to learn
- **Persistent memory** - Your worlds remember everything and evolve over time
- **Lightweight** - Optimized to run on systems with 4GB RAM

## Quick Start

### Prerequisites

- Node.js 18+
- A Google AI Studio API key (free at https://aistudio.google.com/app/apikey)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

## How to Use

1. **Get an API Key**: Visit [Google AI Studio](https://aistudio.google.com/app/apikey) and create a free API key
2. **Configure**: Click Settings and enter your API key
3. **Create a World**: Enter a seed word/phrase or just "drift" into a random world
4. **Explore**:
   - Swipe left/right to move between locations
   - Swipe up to ask the world a question
   - Swipe down to see location details
   - Tap the image to discover hidden details

## Controls

| Action | Effect |
|--------|--------|
| Swipe left/right | Explore new locations |
| Swipe up | Ask the world a question |
| Swipe down | View location details |
| Tap image | Discover hidden details |

## Tech Stack

- React 18 + TypeScript
- Vite (fast, lightweight bundler)
- Google Generative AI (Gemini)
- Local storage for persistence

## System Requirements

- **Minimum**: 4GB RAM, any modern browser
- **Recommended**: 8GB RAM for smoother AI generation

## Project Structure

```
src/
├── components/     # React components for each screen
├── context/        # World state management
├── services/       # AI and storage services
├── types.ts        # TypeScript type definitions
└── App.tsx         # Main application component
```

## License

MIT
