import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { title: string; focus?: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => active && setSuggestions(data.suggestions))
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
    return () => { active = false; };
  }, []);

  if (error) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns."><p role="alert">Unable to load workout suggestions: {error}</p></CapabilityCard>;
  if (suggestions === null) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns."><p role="status">Loading workout suggestions...</p></CapabilityCard>;
  if (suggestions.length === 0) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns."><p>No workout suggestions</p></CapabilityCard>;

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      <ul className="list-group">
        {suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={`${suggestion.title}-${index}`}>
            <strong>{suggestion.title}</strong>
            {suggestion.focus ? ` - ${suggestion.focus}` : ''}
            {suggestion.reason ? <span className="d-block">{suggestion.reason}</span> : null}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
