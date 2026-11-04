import { setOptions } from '@googlemaps/js-api-loader'
import { NgbModule } from '@ng-bootstrap/ng-bootstrap'

import { routes } from './app.routes'
import { tokenInterceptor } from './auth/shared/token.interceptor'

import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners } from '@angular/core'
import { MAT_DATE_LOCALE } from '@angular/material/core'
import { provideRouter } from '@angular/router'

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([tokenInterceptor])),
    importProvidersFrom(NgbModule),
    { provide: MAT_DATE_LOCALE, useValue: 'uk-UA' },
  ],
}

setOptions({
  key: 'AIzaSyAbPIysW8r5gmSPTDnDR3OSZ7lwlwwAIPA',
})
