export interface RankedEntry {
  name: string;
  total: number;
  rank: number;
}

export interface PodiumStep {
  rank: number;
  names: string[];
  total: number;
}

// Regroupe les premières places : les ex æquo partagent une même marche.
export function buildPodium(standings: readonly RankedEntry[], places = 3): PodiumStep[] {
  const steps = new Map<number, PodiumStep>();

  for (const entry of standings) {
    if (entry.rank > places) {
      continue;
    }
    const step = steps.get(entry.rank);
    if (step) {
      step.names.push(entry.name);
    } else {
      steps.set(entry.rank, { rank: entry.rank, names: [entry.name], total: entry.total });
    }
  }

  return [...steps.values()].sort((a, b) => a.rank - b.rank);
}
