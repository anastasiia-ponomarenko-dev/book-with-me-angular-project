import { setOptions } from '@googlemaps/js-api-loader'

import { routes } from './app.routes'
import { tokenInterceptor } from './auth/shared/token.interceptor'

import { provideHttpClient, withInterceptors } from '@angular/common/http'
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core'
import { provideRouter } from '@angular/router'

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes), provideHttpClient(withInterceptors([tokenInterceptor]))],
}

setOptions({
  key: 'AIzaSyAbPIysW8r5gmSPTDnDR3OSZ7lwlwwAIPA',
})
