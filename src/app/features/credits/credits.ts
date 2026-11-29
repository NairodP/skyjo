import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/components/icon/icon';

@Component({
  selector: 'app-credits',
  imports: [RouterLink, Icon],
  templateUrl: './credits.html',
})
export class Credits {}
