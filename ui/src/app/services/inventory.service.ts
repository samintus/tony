import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private baseUrl = 'http://localhost:5000/inventory';

  constructor(private http: HttpClient) {}

  // Load all active inventory
  getInventory(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  // Add new item
  addItem(data: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, data);
  }

  // Update item by ID
  updateItem(id: string, data: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, data);
  }

  // Soft delete (disable) item by ID
  softDeleteItem(id: string): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/${id}/disable`, {});
  }

  // Export current list to PDF
  exportToPDF(data: any[]): void {
    const doc = new jsPDF();
    const dateStr = new Date().toLocaleDateString();

    doc.setFontSize(18);
    doc.text("Inventory Report", 14, 15);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${dateStr}`, 14, 23);

    const headers = [
      ['Item', 'Supplier', 'Code', 'Unit Size', 'Order', 'Status', 'Area', 'Type', 'Contact']
    ];

    const body = data.map(item => [
      item.itemDescription,
      item.supplier,
      item.code,
      item.unitSize,
      item.order,
      item.orderStatus,
      item.storageArea,
      item.type,
      item.contact
    ]);

    autoTable(doc, {
      startY: 30,
      head: headers,
      body: body,
    });

    doc.save(`inventory-${dateStr.replace(/\//g, '-')}.pdf`);
  }
}
