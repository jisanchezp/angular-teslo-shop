import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ProductCardComponent } from '@products/components/product-card/product-card';
import { ProductService } from '@products/services/product-service';
import { Pagination } from '@shared/components/pagination/pagination';
import { PaginationState } from '@shared/components/pagination/pagination-state';
import { map } from 'rxjs';

@Component({
  selector: 'app-gender-page',
  imports: [ProductCardComponent, Pagination],
  templateUrl: './gender-page.html',
})
export class GenderPage {
  activatedRoute = inject(ActivatedRoute);
  productsService = inject(ProductService);

    protected paginationState = inject(PaginationState);

  gender = toSignal(this.activatedRoute.params.pipe(map(p => p['gender'])));

  productResource = rxResource({
    params: () => ({
      page: this.paginationState.currentPage() - 1,
      limit: this.paginationState.limit(),
      gender: this.gender() as string}
    ),
    stream: ({params}) => {
      return this.productsService.getProducts({
        limit: params.limit,
        offset: params.page * params.limit,
        gender: params.gender
      });
    }
  })
}
