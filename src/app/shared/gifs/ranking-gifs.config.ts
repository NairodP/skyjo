export interface GifLicense {
  readonly name: string;
  readonly url: string;
}

export interface RankingGif {
  readonly src: string;
  readonly still: string;
  readonly alt: string;
  readonly author: string;
  readonly license: GifLicense;
  readonly sourceUrl: string;
}

const CC_BY_SA_4: GifLicense = {
  name: 'CC BY-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr',
};

const CC_BY_SA_3: GifLicense = {
  name: 'CC BY-SA 3.0',
  url: 'https://creativecommons.org/licenses/by-sa/3.0/deed.fr',
};

const PUBLIC_DOMAIN: GifLicense = {
  name: 'Domaine public',
  url: 'https://creativecommons.org/publicdomain/mark/1.0/deed.fr',
};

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
      author: 'Wikimedia Foundation',
      license: CC_BY_SA_4,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Wikipedia20_animated_Confetti.gif',
    },
    {
      src: 'gifs/winner/confetti-easter-egg.gif',
      still: 'gifs/winner/confetti-easter-egg-still.png',
      alt: 'Mascotte ronde avec un chapeau de fête, qui lance des confettis',
      author: 'Wikimedia Foundation',
      license: CC_BY_SA_4,
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Wikipedia_25th_anniversary_Easter_Egg_confetti-idle-light.gif',
    },
  ],
  loser: [
    {
      src: 'gifs/loser/sad-lilyu.gif',
      still: 'gifs/loser/sad-lilyu-still.png',
      alt: 'Émoticône jaune qui pleure',
      author: 'Lilyu',
      license: PUBLIC_DOMAIN,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sad.gif',
    },
    {
      src: 'gifs/loser/sadness-grph3b18.gif',
      still: 'gifs/loser/sadness-grph3b18-still.png',
      alt: 'Homme au visage triste et déçu',
      author: 'GRPH3B18',
      license: CC_BY_SA_3,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sadness.gif',
    },
  ],
};
