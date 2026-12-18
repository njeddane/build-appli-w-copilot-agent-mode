import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => active && setLeaderboard(data.leaderboard))
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
      });
    return () => { active = false; };
  }, []);

  if (error) return <CapabilityCard title="Leaderboard" description="Compare team point totals."><p role="alert">Unable to load leaderboard: {error}</p></CapabilityCard>;
  if (leaderboard === null) return <CapabilityCard title="Leaderboard" description="Compare team point totals."><p role="status">Loading leaderboard...</p></CapabilityCard>;
  if (leaderboard.length === 0) return <CapabilityCard title="Leaderboard" description="Compare team point totals."><p>No leaderboard rankings or scores</p></CapabilityCard>;

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      <ol className="list-group list-group-numbered">
        {leaderboard.map((entry) => (
          <li className="list-group-item d-flex justify-content-between" key={entry.teamName}>
            <span>{entry.teamName}</span>
            <span>{entry.totalPoints} points</span>
          </li>
        ))}
      </ol>
    </CapabilityCard>
  );
}
