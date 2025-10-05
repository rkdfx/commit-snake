import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { GameStats } from './components/GameStats';
import { ContributionBoard } from './components/ContributionBoard';
import { useSnakeGame } from './hooks/useSnakeGame';
import { fetchGitHubContributions, generateMockContributions } from './services/githubService';
import type { ContributionDay } from './types';
import './App.css';

function App() {
  const [contributions, setContributions] = useState<ContributionDay[]>(generateMockContributions());
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { snake, eatenContributions, bombs, score, gameOver, paused, resetGame } = useSnakeGame({
    contributions,
  });

  const handleSearch = async (searchUsername: string) => {
    setLoading(true);
    setError(null);

    try {
      const result = await fetchGitHubContributions(searchUsername);
      setContributions(result.contributions);
      setUsername(result.username);
      resetGame();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contributions');
      console.error('Failed to fetch contributions:', err);
      // Fallback to mock data
      setContributions(generateMockContributions());
      setUsername(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    setError(null);
    setContributions(generateMockContributions('demo-user'));
    setUsername('Demo User');
    resetGame();
  };

  return (
    <div className="app">
      <div className="container">
        <GameStats
          score={score}
          gameOver={gameOver}
          paused={paused}
          username={username}
          onReset={resetGame}
        />

        <SearchBar onSearch={handleSearch} onDemo={handleDemo} loading={loading} />

        {error && (
          <div className="error-message">
            <strong>⚠️ {error}</strong>
            <p className="error-hint">
              Playing with demo contributions instead.
              Note: GitHub data fetching may be limited due to CORS restrictions.
            </p>
          </div>
        )}

        {loading && (
          <div className="loading-message">
            <div className="spinner"></div>
            <p>Loading GitHub contributions...</p>
          </div>
        )}

        {!loading && <ContributionBoard contributions={contributions} snake={snake} eatenContributions={eatenContributions} bombs={bombs} />}

        <footer className="footer">
          <p>
            Play snake on GitHub contribution charts!
          </p>
          <p className="footer-hint">
            Search for any GitHub username to play on their real contribution graph
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
