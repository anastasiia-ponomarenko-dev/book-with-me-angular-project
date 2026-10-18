import { UserService } from '../shared/auth.service'
import { loginUser } from '../shared/login.model'

import { HttpErrorResponse } from '@angular/common/http'
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  formData = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required),
  })
  private userService = inject(UserService)
  private router = inject(Router)
  private route = inject(ActivatedRoute)
  private cdr = inject(ChangeDetectorRef)
  registrationSuccess = false

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.registrationSuccess = params.get('registered') === 'success'
    })
  }

  onSubmit(): void {
    if (this.formData.invalid) {
      return
    }

    this.userService.loginUser(<loginUser>this.formData.getRawValue()).subscribe({
      next: () => {
        this.router.navigate([''])
        this.cdr.detectChanges()
      },
      error: (error: HttpErrorResponse) => {
        this.formData.setErrors({ server: error.error.errors })
      },
    })
  }
}
