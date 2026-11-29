import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/components/icon/icon';

@Component({
  selector: 'app-rules',
  imports: [RouterLink, Icon],
  templateUrl: './rules.html',
  styleUrl: './rules.scss',
})
export class Rules {}
