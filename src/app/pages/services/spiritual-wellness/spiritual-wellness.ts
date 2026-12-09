import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LazyVideoDirective } from '../../../directives/lazy-video';

@Component({
  selector: 'app-spiritual-wellness',
  imports: [RouterLink, LazyVideoDirective],
  templateUrl: './spiritual-wellness.html',
  styleUrl: './spiritual-wellness.css',
})
export class SpiritualWellnessComponent {}
