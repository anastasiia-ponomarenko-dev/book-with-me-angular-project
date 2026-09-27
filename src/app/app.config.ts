import { setOptions } from '@googlemaps/js-api-loader'

import { routes } from './app.routes'

import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideRouter } from '@angular/router'

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
}

setOptions({
  key: 'AIzaSyAbPIysW8r5gmSPTDnDR3OSZ7lwlwwAIPA',
})
