import { Component, inject } from '@angular/core';
import { ProductCardComponent } from '@products/components/product-card/product-card';
import { ProductService } from '@products/services/product-service';
import { rxResource } from '@angular/core/rxjs-interop';
import { Pagination } from '@shared/components/pagination/pagination';
import { PaginationState } from '@shared/components/pagination/pagination-state';

@Component({
  selector: 'app-home-page',
  imports: [ProductCardComponent, Pagination],
  templateUrl: './home-page.html',
})
export class HomePageComponent {
  private productsService = inject(ProductService);
  protected paginationState = inject(PaginationState);

  productResource = rxResource({
    params: () => (
      { page: this.paginationState.currentPage() - 1,
        limit: this.paginationState.limit()
      }),
    stream: ({params}) => {
      return this.productsService.getProducts({
        limit: params.limit,
        offset: params.page * params.limit,
        gender: ''
      });
    }
  })
}
