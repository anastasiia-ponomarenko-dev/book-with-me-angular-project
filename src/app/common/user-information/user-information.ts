import { finalize } from 'rxjs'

import { UserService } from '../../auth/shared/auth.service'
import { User } from '../../auth/shared/user.model'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, OnInit, inject, signal } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-user-information',
  styleUrl: './user-information.scss',
  templateUrl: './user-information.html',
})
export class UserInformation implements OnInit {
  private readonly userService = inject(UserService)

  user = signal<User | null>(null)
  uploading = signal(false)
  loading = signal(false)
  error = signal('')
  isEditing = signal(false)
  stats = signal({
    rentalsCount: 0,
    bookingsCount: 0,
    rentalBookingsCount: 0,
  })
  saving = signal(false)

  profileForm = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  })

  passwordForm = new FormGroup({
    currentPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    newPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
    confirmPassword: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  })

  changingPassword = signal(false)
  passwordError = signal('')
  passwordSuccess = signal('')

  toggleEditProfile(): void {
    if (this.isEditing()) {
      const currentUser = this.user()

      if (currentUser) {
        this.profileForm.patchValue({
          username: currentUser.username,
          email: currentUser.email ?? '',
        })
      }

      this.passwordForm.reset()
      this.passwordError.set('')
      this.passwordSuccess.set('')
      this.error.set('')
    }

    this.isEditing.update((value) => !value)
  }

  saveProfile(): void {
    if (this.profileForm.invalid || this.saving()) {
      this.profileForm.markAllAsTouched()

      return
    }

    this.saving.set(true)
    this.error.set('')

    this.userService
      .updateProfile(this.profileForm.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (updatedUser) => {
          this.user.update((current) => (current ? { ...current, ...updatedUser } : updatedUser))
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(error.error?.errors?.[0]?.detail ?? 'Failed to update profile.')
        },
      })
  }

  changePassword(): void {
    if (this.passwordForm.invalid || this.changingPassword()) {
      this.passwordForm.markAllAsTouched()

      return
    }

    this.changingPassword.set(true)
    this.passwordError.set('')
    this.passwordSuccess.set('')

    this.userService
      .changePassword(this.passwordForm.getRawValue())
      .pipe(finalize(() => this.changingPassword.set(false)))
      .subscribe({
        next: () => {
          this.passwordForm.reset()
          this.passwordSuccess.set('Password changed successfully.')
        },
        error: (error: HttpErrorResponse) => {
          this.passwordError.set(error.error?.errors?.[0]?.detail ?? 'Failed to change password.')
        },
      })
  }

  onAvatarSelected(event: Event): void {
    const input = <HTMLInputElement>event.target
    const file = input.files?.[0]

    if (!file) {
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      this.error.set('Image must not exceed 5 MB.')

      return
    }

    this.uploading.set(true)
    this.error.set('')

    this.userService.uploadAvatar(file).subscribe({
      next: (updatedUser) => {
        this.user.update((current) => (current ? { ...current, avatar: updatedUser.avatar } : current))
        this.uploading.set(false)
        input.value = ''
      },

      error: () => {
        this.error.set('Failed to upload avatar.')
        this.uploading.set(false)
        input.value = ''
      },
    })
  }

  ngOnInit(): void {
    const userId = this.userService.getUserId()

    if (!userId) {
      this.error.set('User is not authenticated.')
      this.loading.set(false)

      return
    }

    this.userService.getUserById(userId).subscribe({
      next: (user) => {
        this.user.set(user)
        this.profileForm.patchValue({
          username: user.username,
          email: user.email ?? '',
        })
        this.loading.set(false)
      },
      error: () => {
        this.error.set('Failed to load profile.')
        this.loading.set(false)
      },
    })
    this.userService.getProfileStats().subscribe({
      next: (stats) => {
        this.stats.set(stats)
      },
      error: () => {
        this.error.set('Failed to load profile statistics')
      },
    })
  }
}
