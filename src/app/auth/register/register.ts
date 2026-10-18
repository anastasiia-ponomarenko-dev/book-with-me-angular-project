import { UserService } from '../shared/auth.service'
import { registrationUser } from '../shared/register.model'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, inject } from '@angular/core'
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms'
import { Router } from '@angular/router'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  passwordMatchlidator = (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password')?.value
    const confirmation = control.get('passwordConfirmation')?.value

    return password === confirmation ? null : { passwordsMismatch: true }
  }
  formData = new FormGroup(
    {
      username: new FormControl('testUser', Validators.required),
      email: new FormControl('test@gmail.com', [Validators.required, Validators.email]),
      password: new FormControl('1234', Validators.required),
      passwordConfirmation: new FormControl('1234', Validators.required),
    },
    { validators: this.passwordMatchlidator },
  )
  get username(): AbstractControl {
    return this.formData.get('username')!
  }
  private userService = inject(UserService)
  private router = inject(Router)
  onSubmit(): void {
    if (this.formData.invalid) {
      return
    }

    this.userService.registerUser(<registrationUser>this.formData.getRawValue()).subscribe({
      next: () => {
        this.router.navigate(['/auth'], {
          queryParams: {
            registered: 'success',
          },
        })
      },
      error: (error: HttpErrorResponse) => {
        this.formData.setErrors({ server: error.error.errors })
      },
    })
  }
}
