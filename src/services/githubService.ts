import type { ContributionDay } from '../types';

interface ContributionResponse {
  contributions: ContributionDay[];
  username: string;
}

/**
 * Fetch GitHub contribution data for a user
 * Uses multiple CORS proxies with fallbacks
 */
export async function fetchGitHubContributions(
  username: string
): Promise<ContributionResponse> {
  const githubUrl = `https://github.com/users/${username}/contributions`;

  // Note: CORS proxies are unreliable. For production use, consider:
  // 1. Deploying your own backend proxy server
  // 2. Using GitHub GraphQL API with authentication
  // 3. Using a serverless function (Vercel, Netlify, AWS Lambda)

  const corsProxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(githubUrl)}`,
    `https://corsproxy.io/?${encodeURIComponent(githubUrl)}`,
  ];

  // Try each proxy in order
  for (const proxyUrl of corsProxies) {
    try {
      console.log(`Attempting to fetch contributions for ${username}...`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(proxyUrl, {
        headers: {
          'Accept': 'text/html',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();

      // Check if we got valid HTML
      if (!html || html.length < 100) {
        throw new Error('Invalid or empty response');
      }

      const contributions = parseContributionsFromHTML(html);

      if (contributions.length === 0) {
        throw new Error('No contributions found in response');
      }

      console.log(`✓ Successfully fetched ${contributions.length} contributions for ${username}`);

      return {
        contributions,
        username,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn(`✗ Proxy failed: ${errorMessage}`);
    }
  }

  // All proxies failed
  console.error('All CORS proxies failed. This is a known limitation - see README.md for details.');
  throw new Error(
    `Unable to fetch GitHub data due to CORS restrictions. Click "Use Demo" to play with demo data.`
  );
}

/**
 * Parse contribution data from GitHub's HTML response
 */
function parseContributionsFromHTML(html: string): ContributionDay[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const contributions: ContributionDay[] = [];

  // Find all contribution rectangles - try multiple selectors
  let rects = doc.querySelectorAll('rect[data-date]');

  // Fallback: try alternative selectors
  if (rects.length === 0) {
    rects = doc.querySelectorAll('svg rect[data-level]');
  }

  console.log(`Found ${rects.length} contribution rectangles`);

  if (rects.length === 0) {
    console.error('No contribution data found in HTML');
    return contributions;
  }

  // Group by week
  let weekIndex = -1;
  let lastDate = '';

  rects.forEach((rect) => {
    const date = rect.getAttribute('data-date') || '';
    if (!date) return;

    const count = parseInt(rect.getAttribute('data-count') || '0', 10);
    const level = parseInt(rect.getAttribute('data-level') || '0', 10);

    // Calculate grid position
    const rectDate = new Date(date);
    const day = rectDate.getDay(); // 0 = Sunday

    // New week starts on Sunday (day 0) or is the first item
    if (day === 0 || lastDate === '') {
      weekIndex++;
    }
    lastDate = date;

    contributions.push({
      date,
      count,
      level,
      x: Math.min(weekIndex, 52), // Cap at 53 weeks (0-52)
      y: day,
    });
  });

  console.log(`Parsed ${contributions.length} contributions`);
  return contributions;
}

/**
 * Generate mock contribution data for testing
 * Creates realistic patterns similar to active GitHub users
 */
export function generateMockContributions(seed?: string): ContributionDay[] {
  const contributions: ContributionDay[] = [];
  const today = new Date();
  const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

  // Use seed for consistent patterns if provided
  const seededRandom = (x: number) => {
    if (seed) {
      const seedValue = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return Math.abs(Math.sin(seedValue + x) * 10000) % 1;
    }
    return Math.random();
  };

  for (let week = 0; week < 53; week++) {
    for (let day = 0; day < 7; day++) {
      const date = new Date(oneYearAgo);
      date.setDate(date.getDate() + week * 7 + day);

      const index = week * 7 + day;
      const randomValue = seededRandom(index);

      // More realistic patterns - less active on weekends, some busy weeks
      const isWeekend = day === 0 || day === 6;
      const busyWeek = week % 4 === 0; // Every 4th week is busier

      let count = 0;
      if (randomValue > 0.3) {
        const baseCount = Math.floor(randomValue * 15);
        const weekendPenalty = isWeekend ? 0.5 : 1;
        const busyBonus = busyWeek ? 1.5 : 1;
        count = Math.floor(baseCount * weekendPenalty * busyBonus);
      }

      const level = count === 0 ? 0 : Math.min(Math.floor(count / 4) + 1, 4);

      contributions.push({
        date: date.toISOString().split('T')[0],
        count,
        level,
        x: week,
        y: day,
      });
    }
  }

  return contributions;
}
