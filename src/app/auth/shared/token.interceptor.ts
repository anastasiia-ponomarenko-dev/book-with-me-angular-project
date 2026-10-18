import { UserService } from './auth.service'

import { HttpInterceptorFn } from '@angular/common/http'
import { inject } from '@angular/core'

export const tokenInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(UserService)
  const token = auth.getAuthToken()

  if (!token) {
    return next(request)
  }

  const authRequest = request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  })

  return next(authRequest)
}
