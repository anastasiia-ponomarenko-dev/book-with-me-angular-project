import { IRental } from '../../rental/shared/rental.model'

export const BOOKING_DATE_FORMAT = 'YYYY-MM-DD'

export interface Booking {
  _id: string
  startAt: string
  endAt: string
  guests: number
  totalPrice: number
  days: number
  createdAt: string
  rental: IRental | null
  rentalSnapshot?: {
    title: string
    city: string
    category: string
    image: string
  }
  user: string | { _id: string; username: string; email: string }
  paymentStatus: 'pending' | 'awaiting_approval' | 'paid' | 'failed' | 'cancelled' | 'refund_pending' | 'declined'
  ownerAmount: number
  platformFee: number
  review?: string | null
}

export interface CreateBooking {
  startAt: string
  endAt: string
  guests: number
  totalPrice: number
  days: number
  rental: string
}
