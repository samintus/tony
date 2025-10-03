import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import {MatFormFieldModule} from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InventoryService } from '../services/inventory.service';


@Component({
  selector: 'app-inventory-list',
  imports: [ MatFormFieldModule, FormsModule, MatInputModule, MatTableModule, CommonModule ],
  templateUrl: './inventory-list.component.html',
  styleUrl: './inventory-list.component.css',
  providers: [InventoryService],
  standalone: true
})
export class InventoryListComponent implements OnInit {
   inventory: any[] = [];
  editingId: string | null = null;
  message = '';
  visibleColumns: { [key: string]: boolean } = {};

  // Filters
  filters = {
    itemDescription: '',
    supplier: '',
    stockMin: null,
    stockMax: null,
    costMin: null,
    costMax: null,
  };

  // Editable columns (customizable in HTML)
  allColumns = [
    { key: 'itemDescription', label: 'Part description', visible: true },
    { key: 'supplier', label: 'Supplier', visible: true },
    { key: 'code', label: 'Code', visible: true },
    { key: 'unitSize', label: 'Unit Size', visible: true },
    { key: 'order', label: 'Order', visible: true },
    { key: 'orderStatus', label: 'Order Status', visible: true },
    { key: 'storageArea', label: 'Storage Area', visible: true },
    { key: 'type', label: 'Type', visible: true },
    { key: 'contact', label: 'Contact', visible: true },
    { key: 'inStock', label: 'In Stock', visible: true },
    { key: 'cost', label: 'Cost', visible: true },
    { key: 'actions', label: 'Actions', visible: true }
  ];

  constructor(private inventoryService: InventoryService) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.inventoryService.getInventory().subscribe(data => {
      this.inventory = data;
    });
  }

  exportPDF(): void {
    this.inventoryService.exportToPDF(this.filteredInventory());
  }

  editItem(item: any): void {
    this.editingId = item._id;
    // ...
  }

  softDelete(id: string): void {
    this.inventoryService.softDeleteItem(id).subscribe(() => {
      this.loadInventory();
    });
  }

  resetForm(): void {
    this.editingId = null;
    // ...
  }

  resetFilters(): void {
    this.filters = {
      itemDescription: '',
      supplier: '',
      stockMin: null,
      stockMax: null,
      costMin: null,
      costMax: null
    };
  }

  isColVisible(key: string): boolean {
    return this.allColumns.find(col => col.key === key)?.visible ?? false;
  }

  filteredInventory(): any[] {
    return this.inventory.filter(item => {
      const matchesText =
        (!this.filters.itemDescription || item.itemDescription?.toLowerCase().includes(this.filters.itemDescription.toLowerCase())) &&
        (!this.filters.supplier || item.supplier?.toLowerCase().includes(this.filters.supplier.toLowerCase()));

      const stock = parseFloat(item.inStock || 0);
      const cost = parseFloat(item.cost || 0);

      const matchesStock = (!this.filters.stockMin || stock >= this.filters.stockMin) &&
                           (!this.filters.stockMax || stock <= this.filters.stockMax);

      const matchesCost = (!this.filters.costMin || cost >= this.filters.costMin) &&
                          (!this.filters.costMax || cost <= this.filters.costMax);

      return matchesText && matchesStock && matchesCost;
    });
  }
  getAllKeys(): string[] {
  if (this.inventory.length === 0) return [];
  const keys = Object.keys(this.inventory[0]);
  if (!keys.includes('actions')) keys.push('actions');
  // Initialize checkboxes
  for (const key of keys) {
    if (!(key in this.visibleColumns)) {
      this.visibleColumns[key] = true;
    }
  }
  return keys;
}
  
   exportToPDF() {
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

    const data = this.inventory.map(item => [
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
      body: data,
    });

    doc.save(`inventory-${dateStr.replace(/\//g, '-')}.pdf`);
  }
}