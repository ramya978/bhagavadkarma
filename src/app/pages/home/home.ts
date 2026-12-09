import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LazyVideoDirective } from '../../directives/lazy-video';

@Component({
  selector: 'app-home',
  imports: [RouterLink, LazyVideoDirective],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {}
