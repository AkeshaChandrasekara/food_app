// src/app/components/orders/order-list/order-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { Order } from '../../../models/order.model';

@Component({
  selector: 'app-order-list',
  //standalone: true,
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.css'],
  imports: [
    CommonModule,    // For *ngIf, *ngFor, date pipe, etc.
    RouterLink,      // For routerLink
    FormsModule      // For ngModel
  ]
})
export class OrderListComponent implements OnInit {
  orders: Order[] = [];
  isLoading: boolean = true;
  selectedStatus: string = 'ALL';
  statuses: string[] = ['ALL', 'PENDING', 'CONFIRMED', 'PREPARING', 'DELIVERED', 'CANCELLED'];

  constructor(private orderService: OrderService) {}

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.isLoading = true;
    this.orderService.getUserOrders().subscribe({
      next: (orders) => {
        this.orders = orders;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.isLoading = false;
      }
    });
  }

  getFilteredOrders(): Order[] {
    if (this.selectedStatus === 'ALL') {
      return this.orders;
    }
    return this.orders.filter(order => order.status === this.selectedStatus);
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'PENDING': '#ffd93d',
      'CONFIRMED': '#6bcfff',
      'PREPARING': '#ff9f43',
      'DELIVERED': '#51cf66',
      'CANCELLED': '#ff6b6b'
    };
    return colors[status] || '#666';
  }

  getStatusLabel(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  formatDate(date: Date | string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  trackOrder(orderId: number) {
    // Implement tracking functionality
    alert(`Tracking order #${orderId}`);
  }
}
