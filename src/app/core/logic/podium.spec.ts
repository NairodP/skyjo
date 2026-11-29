import { buildPodium } from './podium';

describe('buildPodium', () => {
  it('regroupe les ex æquo sur une même marche et ignore la 4e place', () => {
    const podium = buildPodium([
      { name: 'Alice', total: 10, rank: 1 },
      { name: 'Bob', total: 10, rank: 1 },
      { name: 'Chloé', total: 20, rank: 3 },
      { name: 'Denis', total: 30, rank: 4 },
    ]);

    expect(podium).toEqual([
      { rank: 1, names: ['Alice', 'Bob'], total: 10 },
      { rank: 3, names: ['Chloé'], total: 20 },
    ]);
  });

  it('gère une partie à deux joueurs sans troisième marche', () => {
    const podium = buildPodium([
      { name: 'Alice', total: 5, rank: 1 },
      { name: 'Bob', total: 12, rank: 2 },
    ]);

    expect(podium.map((step) => step.rank)).toEqual([1, 2]);
  });
});
