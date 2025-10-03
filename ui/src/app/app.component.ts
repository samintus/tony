import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

import { HttpClient } from '@angular/common/http';


@Component({
  selector: 'app-root',
  imports: [RouterModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  constructor(private http: HttpClient) {
    // Initialize the inventory list
  }
  title = 'inventory-ui';
}
