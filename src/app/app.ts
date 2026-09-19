import { HeaderComponent } from './common/header/header'

import { Component } from '@angular/core'
import { RouterOutlet } from '@angular/router'

@Component({
  imports: [HeaderComponent, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
