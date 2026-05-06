import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductsTable } from "@products/components/products-table/products-table";
import { ProductService } from '@products/services/product-service';
import { Pagination } from '@shared/components/pagination/pagination';
import { PaginationState } from '@shared/components/pagination/pagination-state';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'products-admin-page',
  imports: [ProductsTable, Pagination, RouterLink],
  templateUrl: './products-admin-page.html',
})
export class ProductsAdminPage {
  private productsService = inject(ProductService);
  protected paginationState = inject(PaginationState);
  productsPerPage = signal(10);

  productResource = rxResource({
    params: () => ({
      page: this.paginationState.currentPage() - 1,
      limit: this.paginationState.limit()
    }),
    stream: ({params}) => this.productsService.getProducts({
      limit: params.limit,
      offset: params.page * params.limit,
      gender: ''
    })
  });
}
