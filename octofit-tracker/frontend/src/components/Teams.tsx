import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => active && setTeams(data.teams))
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      });
    return () => { active = false; };
  }, []);

  if (error) return <CapabilityCard title="Teams" description="Manage teams and members."><p role="alert">Unable to load teams: {error}</p></CapabilityCard>;
  if (teams === null) return <CapabilityCard title="Teams" description="Manage teams and members."><p role="status">Loading teams...</p></CapabilityCard>;
  if (teams.length === 0) return <CapabilityCard title="Teams" description="Manage teams and members."><p>No teams</p></CapabilityCard>;

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      <ul className="list-group">
        {teams.map((team, index) => (
          <li className="list-group-item" key={`${team.name}-${index}`}>
            {team.name}{team.mascot ? ` - ${team.mascot}` : ''}
            {team.members?.length ? ` - ${team.members.join(', ')}` : ''}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
