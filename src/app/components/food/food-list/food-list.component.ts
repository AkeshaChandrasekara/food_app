// src/app/components/food/food-list/food-list.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FoodService } from '../../../services/food.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { FoodItem } from '../../../models/food-item.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-food-list',
  //standalone: true,
  templateUrl: './food-list.component.html',
  styleUrls: ['./food-list.component.css'],
  imports: [
    CommonModule,    // For *ngIf, *ngFor, etc.
    RouterLink,      // For routerLink
    FormsModule      // For ngModel
  ]
})
export class FoodListComponent implements OnInit, OnDestroy {
  foodItems: FoodItem[] = [];
  filteredItems: FoodItem[] = [];
  categories: string[] = ['All', 'Pizza', 'Burger', 'Pasta', 'Salad', 'Dessert', 'Drinks'];
  selectedCategory: string = 'All';
  searchQuery: string = '';
  isLoggedIn: boolean = false;
  isLoading: boolean = true;
  private subscriptions: Subscription[] = [];

  constructor(
    private foodService: FoodService,
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadFoodItems();

    const authSub = this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
    });
    this.subscriptions.push(authSub);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadFoodItems() {
    this.isLoading = true;
    const sub = this.foodService.getAvailableFoodItems().subscribe({
      next: (items) => {
        this.foodItems = items;
        this.filteredItems = items;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading food items:', err);
        this.isLoading = false;
      }
    });
    this.subscriptions.push(sub);
  }

  filterByCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  applyFilters() {
    let items = this.foodItems;

    // Filter by category
    if (this.selectedCategory !== 'All') {
      items = items.filter(item => item.category === this.selectedCategory);
    }

    // Filter by search query
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      items = items.filter(item =>
        item.name.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        item.category.toLowerCase().includes(query)
      );
    }

    this.filteredItems = items;
  }

  searchFood() {
    this.applyFilters();
  }

  clearSearch() {
    this.searchQuery = '';
    this.applyFilters();
  }

  addToCart(foodItem: FoodItem) {
    if (!this.isLoggedIn) {
      alert('Please login to add items to cart');
      return;
    }

    if (!foodItem.isAvailable) {
      alert('This item is currently unavailable');
      return;
    }

    const sub = this.cartService.addToCart(foodItem.id!, 1).subscribe({
      next: () => {
        alert(`${foodItem.name} added to cart!`);
      },
      error: (err) => {
        console.error('Error adding to cart:', err);
        alert('Failed to add item to cart');
      }
    });
    this.subscriptions.push(sub);
  }
}
