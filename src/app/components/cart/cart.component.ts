// src/app/components/cart/cart.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Cart } from '../../models/cart.model';

@Component({
  selector: 'app-cart',
 // standalone: true,
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
  imports: [
    CommonModule,    // For *ngIf, *ngFor, etc.
    RouterLink       // For routerLink
  ]
})
export class CartComponent implements OnInit {
  cart: Cart | null = null;
  isLoading: boolean = true;
  isPlacingOrder: boolean = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.isLoading = true;
    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.cart = cart;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading cart:', err);
        this.isLoading = false;
      }
    });
  }

  updateQuantity(cartItemId: number, quantity: number) {
    if (quantity <= 0) {
      this.removeItem(cartItemId);
    } else {
      this.cartService.updateCartItem(cartItemId, quantity).subscribe({
        next: (cart) => {
          this.cart = cart;
        },
        error: (err) => console.error('Error updating quantity:', err)
      });
    }
  }

  removeItem(cartItemId: number) {
    if (confirm('Remove this item from cart?')) {
      this.cartService.removeFromCart(cartItemId).subscribe({
        next: (cart) => {
          this.cart = cart;
        },
        error: (err) => console.error('Error removing item:', err)
      });
    }
  }

  clearCart() {
    if (confirm('Clear all items from cart?')) {
      this.cartService.clearCart().subscribe({
        next: () => {
          this.cart = null;
        },
        error: (err) => console.error('Error clearing cart:', err)
      });
    }
  }

  checkout() {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    if (!user.address || !user.phoneNumber) {
      alert('Please update your address and phone number in your profile before placing an order.');
      return;
    }

    this.isPlacingOrder = true;
    this.orderService.createOrder(user.address, user.phoneNumber).subscribe({
      next: (order) => {
        this.isPlacingOrder = false;
        alert('Order placed successfully! Your order #' + order.id);
        this.router.navigate(['/orders']);
      },
      error: (err) => {
        this.isPlacingOrder = false;
        console.error('Error creating order:', err);
        alert('Failed to place order. Please try again.');
      }
    });
  }

  getTotalItems(): number {
    return this.cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  }
}
