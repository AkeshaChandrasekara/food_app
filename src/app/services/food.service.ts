// src/app/services/food.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { FoodItem } from '../models/food-item.model';

@Injectable({
  providedIn: 'root'
})
export class FoodService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getAllFoodItems(): Observable<FoodItem[]> {
    return this.http.get<FoodItem[]>(`${this.apiUrl}/food`);
  }

  getAvailableFoodItems(): Observable<FoodItem[]> {
    return this.http.get<FoodItem[]>(`${this.apiUrl}/food/available`);
  }

  getFoodItemsByCategory(category: string): Observable<FoodItem[]> {
    return this.http.get<FoodItem[]>(`${this.apiUrl}/food/category/${category}`);
  }

  searchFoodItems(query: string): Observable<FoodItem[]> {
    return this.http.get<FoodItem[]>(`${this.apiUrl}/food/search?query=${query}`);
  }

  getFoodItemById(id: number): Observable<FoodItem> {
    return this.http.get<FoodItem>(`${this.apiUrl}/food/${id}`);
  }

  // Admin methods
  createFoodItem(foodItem: FoodItem): Observable<FoodItem> {
    return this.http.post<FoodItem>(`${this.apiUrl}/admin/food`, foodItem);
  }

  updateFoodItem(id: number, foodItem: FoodItem): Observable<FoodItem> {
    return this.http.put<FoodItem>(`${this.apiUrl}/admin/food/${id}`, foodItem);
  }

  deleteFoodItem(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/food/${id}`);
  }
}
