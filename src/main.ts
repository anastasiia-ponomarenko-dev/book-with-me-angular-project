// / <reference types="@angular/localize" />

import { App } from './app/app'
import { appConfig } from './app/app.config'

import { bootstrapApplication } from '@angular/platform-browser'

// eslint-disable-next-line no-console
bootstrapApplication(App, appConfig).catch((err) => console.error(err))
