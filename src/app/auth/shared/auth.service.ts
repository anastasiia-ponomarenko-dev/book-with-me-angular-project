import { jwtDecode } from 'jwt-decode'
import moment from 'moment'
import { Observable, map } from 'rxjs'

import { loginUser } from './login.model'
import { registrationUser } from './register.model'

import { HttpClient } from '@angular/common/http'
import { Injectable, inject, signal } from '@angular/core'

class DecodedToken {
  exp = 0
  username = ''
  userId = ''
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient)
  private isAuth = signal(false)

  private decodedToken = new DecodedToken()
  constructor() {
    const token = localStorage.getItem('bgm-auth')

    if (token) {
      this.decodedToken = jwtDecode<DecodedToken>(token)
      this.isAuth.set(this.checkToken())
    }
  }
  getUserId(): string | null {
    return this.decodedToken.userId ?? null
  }

  private saveToken(token: string): string {
    this.decodedToken = jwtDecode<DecodedToken>(token)
    localStorage.setItem('bgm-auth', token)
    localStorage.setItem('bgm-meta', JSON.stringify(this.decodedToken))
    this.isAuth.set(true)

    return token
  }
  private getExpiration(): moment.Moment {
    return moment.unix(this.decodedToken.exp)
  }
  private checkToken(): boolean {
    return moment().isBefore(this.getExpiration())
  }

  registerUser(user: registrationUser): Observable<registrationUser> {
    return this.http.post<registrationUser>('http://localhost:3001/api/v1/users/register', user)
  }
  loginUser(user: loginUser): Observable<string> {
    return this.http.post<string>('http://localhost:3001/api/v1/users/auth', user).pipe(map((token) => this.saveToken(token)))
  }
  logout(): void {
    localStorage.removeItem('bgm-auth')
    localStorage.removeItem('bgm-meta')
    this.decodedToken = new DecodedToken()
    this.isAuth.set(false)
  }
  isAuthenticated(): boolean {
    return this.isAuth()
  }
  getUsername(): string {
    return this.decodedToken.username
  }
  getAuthToken(): string | null {
    return localStorage.getItem('bgm-auth')
  }
}
