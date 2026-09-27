import { FontAwesomeModule } from '@fortawesome/angular-fontawesome'
import { NgPipesModule } from 'ngx-pipes'

import { HeaderComponent } from './common/header/header'

import { Component } from '@angular/core'
import { GoogleMapsModule } from '@angular/google-maps'
import { RouterOutlet } from '@angular/router'

@Component({
  imports: [HeaderComponent, RouterOutlet, FontAwesomeModule, NgPipesModule, GoogleMapsModule],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
