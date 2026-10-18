import { UserService } from './auth.service'

import { Injectable, inject } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router'

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  private auth = inject(UserService)
  private router = inject(Router)

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean | UrlTree {
    const isAuthenticated = this.auth.isAuthenticated()
    const isAuthPage = state.url === '/auth' || state.url === '/register'

    if (isAuthenticated && isAuthPage) {
      return this.router.createUrlTree(['/rentals'])
    }

    if (!isAuthenticated && !isAuthPage) {
      return this.router.createUrlTree(['/auth'])
    }

    return true
  }
}
