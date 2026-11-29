import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/components/icon/icon';
import { RANKING_GIFS } from '../../shared/gifs/ranking-gifs.config';

@Component({
  selector: 'app-credits',
  imports: [RouterLink, Icon],
  templateUrl: './credits.html',
  styleUrl: './credits.scss',
})
export class Credits {
  protected readonly gifs = [...RANKING_GIFS.winner, ...RANKING_GIFS.loser];
}
