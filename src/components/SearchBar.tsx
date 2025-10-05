import { useState } from 'react';
import './SearchBar.css';

interface SearchBarProps {
  onSearch: (username: string) => void;
  onDemo: () => void;
  loading: boolean;
}

export function SearchBar({ onSearch, onDemo, loading }: SearchBarProps) {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onSearch(username.trim());
    }
  };

  return (
    <div className="search-bar">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter GitHub username (e.g., torvalds, gaearon)..."
          disabled={loading}
          className="search-input"
        />
        <button type="submit" disabled={loading || !username.trim()} className="search-button">
          {loading ? 'Loading...' : 'Try Username'}
        </button>
        <button
          type="button"
          onClick={onDemo}
          disabled={loading}
          className="demo-button"
        >
          Use Demo
        </button>
      </form>
      <p className="search-hint">
        ⚠️ GitHub search may fail due to CORS. Demo mode always works!
      </p>
    </div>
  );
}
