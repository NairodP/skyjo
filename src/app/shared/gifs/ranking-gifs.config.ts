export interface RankingGif {
  readonly src: string;
  readonly still: string;
  readonly alt: string;
  readonly credit: string;
  readonly sourceUrl: string;
}

// Chemins relatifs (sans "/" initial) pour rester compatibles avec <base href="/skyjo/">.
// `still` est l'image fixe affichée lorsque l'animation est en pause.
// Les listes vides désactivent l'affichage du GIF.
export const RANKING_GIFS: {
  readonly winner: readonly RankingGif[];
  readonly loser: readonly RankingGif[];
} = {
  winner: [
    {
      src: 'gifs/winner/confetti-wikipedia20.gif',
      still: 'gifs/winner/confetti-wikipedia20-still.png',
      alt: 'Confettis colorés qui tombent sur fond rose',
      credit: 'Wikimedia Foundation, CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wikipedia20_animated_Confetti.gif',
    },
    {
      src: 'gifs/winner/confetti-easter-egg.gif',
      still: 'gifs/winner/confetti-easter-egg-still.png',
      alt: 'Mascotte ronde avec un chapeau de fête, qui lance des confettis',
      credit: 'Wikimedia Foundation, CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Wikipedia_25th_anniversary_Easter_Egg_confetti-idle-light.gif',
    },
  ],
  loser: [
    {
      src: 'gifs/loser/sad-lilyu.gif',
      still: 'gifs/loser/sad-lilyu-still.png',
      alt: 'Émoticône jaune qui pleure',
      credit: 'Lilyu, domaine public',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sad.gif',
    },
    {
      src: 'gifs/loser/sadness-grph3b18.gif',
      still: 'gifs/loser/sadness-grph3b18-still.png',
      alt: 'Homme au visage triste et déçu',
      credit: 'GRPH3B18, CC BY-SA 3.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sadness.gif',
    },
  ],
};
