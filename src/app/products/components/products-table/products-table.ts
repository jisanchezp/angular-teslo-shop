import { Component, inject, input } from '@angular/core';
import { Product } from '@products/interfaces/product';
import { ProductImagePipe } from '@products/pipes/product-image';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { Pagination } from '@shared/components/pagination/pagination';

@Component({
  selector: 'products-table',
  imports: [RouterLink, ProductImagePipe, CurrencyPipe],
  templateUrl: './products-table.html',
})
export class ProductsTable {

  products = input.required<Product[]>();

}
