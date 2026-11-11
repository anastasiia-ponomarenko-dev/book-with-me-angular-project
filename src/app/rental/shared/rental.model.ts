import { Booking } from '../../booking/shared/booking.model'

export const CATEGORIES = ['house', 'apartment', 'condo']

export interface IRental {
  _id: string
  title: string
  city: string
  street: string
  country: string
  category: string
  image: string
  bedrooms: number
  description: string
  dailyRate: number
  shared: boolean
  createdAt: string
  user: {
    username: string
  }
  bookings: Booking[]
  deletedAt?: string | null
}
