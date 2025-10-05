# 🐍 Commit Snake

Play the classic Snake game on GitHub contribution charts! Search for any GitHub username and watch the snake navigate through their contribution grid.

![Commit Snake Game](https://img.shields.io/badge/React-19-61dafb?style=flat&logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat&logo=typescript) ![Vite](https://img.shields.io/badge/Vite-7.1-646cff?style=flat&logo=vite)

## 🎮 Features

- **GitHub Username Search**: Load real contribution data from any GitHub user
- **Classic Snake Gameplay**: Navigate through the contribution grid
- **Contribution-Based Food**: Green squares with contributions become food
- **Real-time Scoring**: Track your score as you eat contributions
- **Responsive Design**: Play on desktop or mobile
- **GitHub Pages Ready**: Easily deployable to GitHub Pages

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Deploy to GitHub Pages
npm run deploy
```

## 🎯 How to Play

1. **Start**: Click "Use Demo" to play immediately with demo data
2. **Search** (optional): Try entering a GitHub username - may not work due to CORS limitations
3. **Move**: Use arrow keys (↑↓←→) or WASD to control the snake
4. **Eat**: Navigate to green contribution squares to grow your snake
5. **Avoid**: Don't hit the walls or your own body!
6. **Pause**: Press Space to pause/resume the game

> **💡 Tip:** The "Use Demo" button always works and provides a great gameplay experience with realistic contribution patterns!

## 🛠️ Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **GitHub API** - Fetching contribution data (via CORS proxy)

## 📦 Project Structure

```
src/
├── components/          # React components
│   ├── ContributionBoard.tsx
│   ├── SearchBar.tsx
│   └── GameStats.tsx
├── hooks/              # Custom React hooks
│   └── useSnakeGame.ts
├── services/           # API services
│   └── githubService.ts
├── types/              # TypeScript types
│   └── index.ts
└── App.tsx             # Main application
```

## 🌐 Deployment

This project is configured for GitHub Pages deployment:

1. Update `vite.config.ts` with your repository name
2. Run `npm run deploy`
3. Enable GitHub Pages in your repository settings (use `gh-pages` branch)

## 🎨 Customization

### Change Snake Color

Edit `src/components/ContributionBoard.css`:

```css
.snake-head {
  background-color: #your-color !important;
}
```

### Adjust Game Speed

Edit `src/hooks/useSnakeGame.ts`:

```typescript
const GAME_SPEED = 150; // milliseconds (lower = faster)
```

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit PRs.

## 📝 License

MIT

## 🙏 Acknowledgments

- Inspired by GitHub's contribution graph design
