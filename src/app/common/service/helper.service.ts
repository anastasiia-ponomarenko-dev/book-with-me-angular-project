import moment, { Moment } from 'moment'

import { BOOKING_DATE_FORMAT } from '../../booking/shared/booking.model'

import { Injectable } from '@angular/core'

@Injectable({
  providedIn: 'root',
})
export class HelperService {
  private getRangeOfDates(startAt: string | Date, endAt: string | Date, dateFormat: string): string[] {
    const tempDates: string[] = []
    const mEndAt = moment(endAt)
    let mStartAt: Moment = moment(startAt)

    while (mStartAt.isSameOrBefore(mEndAt, 'day')) {
      tempDates.push(mStartAt.format(dateFormat))
      mStartAt = mStartAt.add(1, 'day')
    }

    return tempDates
  }
  private formatDate(date: string | Date, dateFormat: string): string {
    return moment(date).format(dateFormat)
  }
  formatBookingDate(date: string | Date): string {
    return this.formatDate(date, BOOKING_DATE_FORMAT)
  }
  getBookingRangeOfDates(startAt: string | Date, endAt: string | Date): string[] {
    return this.getRangeOfDates(startAt, endAt, BOOKING_DATE_FORMAT)
  }
}
