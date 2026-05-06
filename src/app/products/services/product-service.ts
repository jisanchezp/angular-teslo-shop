import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { User } from '@auth/interfaces/user';
import { Gender, Product, ProductResponse } from '@products/interfaces/product';
import { catchError, forkJoin, map, Observable, switchMap, of, tap, throwError } from 'rxjs';
import { environment } from 'src/environments/environment.development';

const baseUrl = environment.api.baseUrl;
const productsEndpoint = environment.api.products;

interface Options {
  limit?: number;
  offset?: number;
  gender?: string;
}

const emptyProduct: Product = {
  id: 'new',
  title: '',
  price: 0,
  description: '',
  slug: '',
  stock: 0,
  sizes: [],
  gender: Gender.Men,
  tags: [],
  images: [],
  user: {} as User
};

@Injectable({providedIn: 'root'})
export class ProductService {

  private http = inject(HttpClient);
  private productsCache = new Map<string, ProductResponse>();
  private productCache = new Map<string, Product>();

  getProducts(options: Options): Observable<ProductResponse> {

    const { limit = 9, offset = 0, gender = '' } = options;

    const key = `${limit}-${offset}-${gender}`;

    if (this.productsCache.has(key)){
      return of(this.productsCache.get(key)!);
    }

    return this.http.get<ProductResponse>(`${baseUrl}${productsEndpoint}`,
      {
        params: {
          limit: limit,
          offset: offset,
          gender: gender
      }
    })
    .pipe(
      // tap(response => console.log('Products response:', response)),
      tap(response => {
        this.productsCache.set(key, response);
      }),
      catchError(error => {
        console.error('Error fetching products:', error);
        return throwError(() => new Error('Failed to fetch products. Please try again later.'));
      })
    );
  }

  getProductByIdSlug(idSlug: string): Observable<Product> {

    if (this.productCache.has(idSlug)){
      return of(this.productCache.get(idSlug)!);
    }

    return this.http.get<Product>(`${baseUrl}${productsEndpoint}/${idSlug}`)
    .pipe(
      tap((product) => console.log("Product by idSlug: ", product)),
      tap((product) => this.productCache.set(idSlug, product)),
      catchError(error => {
        console.log('Error fetching product by idSlug', error);
        return throwError(() => new Error('Product not found.'));
      })
    );
  }

  getProductById(id: string): Observable<Product> {

    if (id === 'new') return of(emptyProduct);

    if (this.productCache.has(id)){
      return of(this.productCache.get(id)!);
    }

    return this.http.get<Product>(`${baseUrl}${productsEndpoint}/${id}`)
    .pipe(
      tap((product) => console.log("Product by id: ", product)),
      tap((product) => this.productCache.set(id, product)),
      catchError(error => {
        console.log('Error fetching product by id', error);
        return throwError(() => new Error('Product not found.'));
      })
    );
  }

  updateProduct(id: string, product: Partial<Product>, imageFileList?: FileList) {
    const currentImages = product.images ?? [];

    return this.uploadImages(imageFileList).pipe(
        map(imagesNames => ({
          ...product,
          images: [currentImages, ...imagesNames]

        })),
        switchMap(
          updatedProduct => this.http.patch<Product>(`${baseUrl}${productsEndpoint}/${id}`, updatedProduct)
        ),
        tap(updatedProduct => this.updateProductCache(updatedProduct)
        )
      );
  }

  createProduct(productLike: Partial<Product>, imageFileList?: FileList) {
    const currentImages = productLike.images ?? [];

    return this.uploadImages(imageFileList).pipe(
      map(imageNames => ({
        ...productLike,
        images: [...currentImages, ...imageNames]
      })),
      switchMap(
        createdProduct => this.http.post<Product>(`${baseUrl}${productsEndpoint}/`, createdProduct)
      ),
      tap(createdProduct =>this.updateProductCache(createdProduct))
    );
  }

  updateProductCache(product: Product, updateProductsCache: boolean = true){
    const productId = product.id;

    this.productCache.set(productId, product);

    if (updateProductsCache) {
      this.productsCache.forEach(productResponse => {
        productResponse.products = productResponse.products.map(p =>
          p.id === productId ? product : p
        )
      });
    }
  }

  uploadImages(fileList?: FileList): Observable<string[]> {
    if (!fileList || fileList.length === 0) return of([]);

    const uploadObservables = Array.from(fileList).map(file => this.uploadImage(file));

    return forkJoin(uploadObservables).pipe(
      tap(uploadedFileNames => console.log('Uploaded file names:', uploadedFileNames))
    );
  }

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${baseUrl}${environment.api.productImage}`, formData).pipe(
      tap(response => console.log('Upload response:', response)),
      map((response: any) => response.fileName as string),
      catchError(error => {
        console.error('Error uploading image:', error);
        return throwError(() => new Error(`Failed to upload image ${file.name}. Please try again later.`));
      })
    );
  }
}
