import { Component } from '@angular/core';

import { HomeComponent } from '../../events/home/home.component';
import { FeaturedEventsComponent } from '../../events/featured-events/featured-events.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [HomeComponent, FeaturedEventsComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent {}
