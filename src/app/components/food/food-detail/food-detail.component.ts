// src/app/components/food/food-detail/food-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FoodService } from '../../../services/food.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { FoodItem } from '../../../models/food-item.model';

@Component({
  selector: 'app-food-detail',
 // standalone: true,
  templateUrl: './food-detail.component.html',
  styleUrls: ['./food-detail.component.css'],
  imports: [
    CommonModule    // For *ngIf, *ngFor, etc.
  ]
})
export class FoodDetailComponent implements OnInit {
  foodItem: FoodItem | null = null;
  quantity: number = 1;
  isLoading: boolean = true;
  isLoggedIn: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private foodService: FoodService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadFoodItem(Number(id));
    }
  }

  loadFoodItem(id: number) {
    this.isLoading = true;
    this.foodService.getFoodItemById(id).subscribe({
      next: (item) => {
        this.foodItem = item;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading food item:', err);
        this.isLoading = false;
        this.router.navigate(['/food']);
      }
    });
  }

  increaseQuantity() {
    this.quantity++;
  }

  decreaseQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart() {
    if (!this.isLoggedIn) {
      alert('Please login to add items to cart');
      this.router.navigate(['/login']);
      return;
    }

    if (this.foodItem && this.foodItem.isAvailable) {
      this.cartService.addToCart(this.foodItem.id!, this.quantity).subscribe({
        next: () => {
          alert(`${this.quantity} ${this.foodItem?.name} added to cart!`);
        },
        error: (err) => {
          console.error('Error adding to cart:', err);
          alert('Failed to add item to cart');
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/food']);
  }
}
