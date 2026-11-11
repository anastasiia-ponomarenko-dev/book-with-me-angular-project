import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { NgPipesModule } from 'ngx-pipes'

import { IRental } from '../../rental/shared/rental.model'
import { RentalService } from '../../rental/shared/rental.service'

import { ManageRentalsBooking } from './manage-rentals-booking/manage-rentals-booking'

import { DatePipe } from '@angular/common'
import { Component, OnInit, TemplateRef, inject, signal } from '@angular/core'
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'
import { RouterLink } from '@angular/router'

@Component({
  imports: [RouterLink, NgPipesModule, DatePipe, ManageRentalsBooking, MatSnackBarModule],
  selector: 'app-manage-rentals',
  styleUrl: './manage-rentals.scss',
  templateUrl: './manage-rentals.html',
})
export class ManageRentals implements OnInit {
  private rentalService = inject(RentalService)
  private snackBar = inject(MatSnackBar)
  modalService = inject(NgbModal)

  rentals = signal<IRental[]>([])
  loading = signal(true)
  error = signal('')
  actionError = signal('')
  processingRentalId = signal<string | null>(null)

  ngOnInit(): void {
    this.rentalService.getUserRentals().subscribe({
      next: (rentals) => {
        this.rentals.set(rentals)
        this.loading.set(false)
      },
      error: () => {
        this.error.set('Failed to load your rentals')
        this.loading.set(false)
      },
    })
  }
  openRestoreModal(content: TemplateRef<unknown>): void {
    const modalRef = this.modalService.open(content)

    modalRef.hidden.subscribe(() => {
      this.actionError.set('')
    })
  }

  openDeleteModal(content: TemplateRef<unknown>): void {
    const modalRef = this.modalService.open(content)

    modalRef.hidden.subscribe(() => {
      this.actionError.set('')
    })
  }
  restoreRental(rentalId: string, modal: NgbActiveModal): void {
    this.actionError.set('')
    this.processingRentalId.set(rentalId)

    this.rentalService.restoreRental(rentalId).subscribe({
      next: () => {
        this.rentals.update((rentals) => rentals.map((rental) => (rental._id === rentalId ? { ...rental, deletedAt: null } : rental)))

        this.processingRentalId.set(null)
        modal.close()
        this.snackBar.open('Your rental succsesfully restored!', 'Close', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['booking-succes-snackbar'],
        })
      },
      error: (error) => {
        this.actionError.set(error.error?.errors?.[0]?.detail ?? 'Failed to restore rental')
        this.processingRentalId.set(null)
      },
    })
  }
  confirmDelete(rentalId: string, modal: NgbModalRef): void {
    this.actionError.set('')
    this.processingRentalId.set(rentalId)

    this.rentalService.deleteRental(rentalId).subscribe({
      next: (response) => {
        this.rentals.update((rentals) =>
          rentals.map((rental) => (rental._id === rentalId ? { ...rental, deletedAt: response.deletedAt } : rental)),
        )

        this.processingRentalId.set(null)
        modal.close()
        this.snackBar.open('Your rental succsesfully delated! You can restore it in your manage section!', 'Close', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['booking-succes-snackbar'],
        })
      },
      error: (error) => {
        this.actionError.set(error.error?.errors?.[0]?.detail ?? 'Failed to delete rental')
        this.processingRentalId.set(null)
      },
    })
  }
}
