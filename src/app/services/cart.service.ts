// src/app/services/cart.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Cart } from '../models/cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = environment.apiUrl;
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient) { }

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.apiUrl}/cart`)
      .pipe(tap(cart => this.cartSubject.next(cart)));
  }

  addToCart(foodItemId: number, quantity: number): Observable<Cart> {
    return this.http.post<Cart>(`${this.apiUrl}/cart/add/${foodItemId}?quantity=${quantity}`, {})
      .pipe(tap(cart => this.cartSubject.next(cart)));
  }

  removeFromCart(cartItemId: number): Observable<Cart> {
    return this.http.delete<Cart>(`${this.apiUrl}/cart/remove/${cartItemId}`)
      .pipe(tap(cart => this.cartSubject.next(cart)));
  }

  updateCartItem(cartItemId: number, quantity: number): Observable<Cart> {
    return this.http.put<Cart>(`${this.apiUrl}/cart/update/${cartItemId}?quantity=${quantity}`, {})
      .pipe(tap(cart => this.cartSubject.next(cart)));
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/cart/clear`)
      .pipe(tap(() => this.cartSubject.next(null)));
  }

  refreshCart(): void {
    this.getCart().subscribe();
  }
}
