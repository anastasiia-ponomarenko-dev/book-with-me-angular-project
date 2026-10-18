import { UserService } from '../../auth/shared/auth.service'

import { Component, inject } from '@angular/core'
import { Router, RouterLink } from '@angular/router'

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
  imports: [RouterLink],
})
export class HeaderComponent {
  protected auth = inject(UserService)
  private router = inject(Router)

  logout(): void {
    this.auth.logout()
    this.router.navigate(['/auth'])
  }
}
