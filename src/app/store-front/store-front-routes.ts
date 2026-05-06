import { Routes } from "@angular/router";
import { StoreFrontLayoutComponent } from "./layouts/store-front-layout/store-front-layout";
import { HomePageComponent } from "./pages/home-page/home-page";
import { GenderPage as GenderPageComponent } from "./pages/gender-page/gender-page";
import { ProductPage as ProductPageComponent } from "./pages/product-page/product-page";
import { NotFoundPage as NotFoundPageComponent } from "./pages/not-found-page/not-found-page";

export const storeFrontRoutes: Routes = [

  {
    path: '',
    component: StoreFrontLayoutComponent,
    children: [
      {
        path: '',
        component: HomePageComponent,
      },
      {
        path: 'gender/:gender',
        component: GenderPageComponent,

      },
      {
        path: 'product/:id',
        component: ProductPageComponent,
      },
      {
        path: '**',
        component: NotFoundPageComponent
      }
    ]
  },

  {
    path: '**',
    redirectTo: '',
  }

]

export default storeFrontRoutes;
