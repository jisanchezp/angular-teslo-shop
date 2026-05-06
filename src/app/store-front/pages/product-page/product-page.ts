import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ProductService } from '../../../products/services/product-service';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { ProductCarrouselComponent } from "@products/components/product-carrousel/product-carrousel";

@Component({
  selector: 'app-product-page',
  imports: [ProductCarrouselComponent],
  templateUrl: './product-page.html',
})
export class ProductPage {
  productService = inject(ProductService);
  activatedRoute = inject(ActivatedRoute);
  // idSlug = toSignal(this.activatedRoute.params.pipe(map(p => p['id'])));
  idSlug: string = this.activatedRoute.snapshot.params['id'];

  productResource = rxResource({
    params: () => ({idSlug: this.idSlug }),
    stream: ({params}) => this.productService.getProductByIdSlug(params.idSlug)
  });
}
