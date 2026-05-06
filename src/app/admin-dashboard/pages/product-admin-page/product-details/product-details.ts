import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductCarrouselComponent } from '@products/components/product-carrousel/product-carrousel';
import { Product } from '@products/interfaces/product';
import { FormUtils } from '@utils/form-utils';
import { FormErrorLabel } from "@shared/components/form-error-label/form-error-label";
import { ProductService } from '@products/services/product-service';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'product-details',
  imports: [ProductCarrouselComponent, ReactiveFormsModule, FormErrorLabel],
  templateUrl: './product-details.html',
})
export class ProductDetails implements OnInit {
  product = input.required<Product>();

  router = inject(Router);
  fb = inject(FormBuilder);
  productService = inject(ProductService);
  wasSaved = signal(false);

  imageFileList: FileList | null = null;
  tempImages = signal<string[]>([]);
  imagesToCarrousel = computed(() => [...this.product().images, ...this.tempImages()]);

  productForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(FormUtils.slugPattern)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    sizes: [['']],
    images: [[]],
    tags: [''],
    gender: ['men', [Validators.required, Validators.pattern(/men|women|kid|unisex/)]]
  })

  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

  ngOnInit(): void {
    this.setFormValue(this.product());
  }

  setFormValue(formLike: Partial<Product>) {
    // this.productForm.reset(this.product() as any);
    this.productForm.patchValue(formLike as any);
    this.productForm.patchValue({ tags: formLike.tags?.join(',') })
  }

  onSizeChange(size: string){
    const currentSizes = this.productForm.value.sizes ?? [];

    if (currentSizes.includes(size)){
      currentSizes.splice(currentSizes.indexOf(size), 1);
    }
    else{
      currentSizes.push(size);
    }

    this.productForm.patchValue({ sizes: currentSizes})
  }

  async onSubmit(){
    const isValid = this.productForm.valid;
    this.productForm.markAsTouched();
    if (!isValid) return;

    const formValue = this.productForm.value;
    const productLike: Partial<Product> = {
      ...(formValue as any),
      tags: formValue.tags
        ?.toLocaleLowerCase().split(',')
        .map(tag => tag.trim())
    }

    if (productLike.id === 'new'){
      this.createProduct(productLike);
    } else {
      this.updateProduct(productLike);
    }

    this.wasSaved.set(true);
    setTimeout(() => {
      this.wasSaved.set(false);
    }, 3000);
  }
  async createProduct(productLike: Partial<Product>) {
    const product = await firstValueFrom(
      this.productService.createProduct(productLike, this.imageFileList ?? undefined)
    );

    this.router.navigate(['/admin/products/', product.id]);
  }

  async updateProduct(productLike: Partial<Product>){
    await firstValueFrom(
      this.productService.updateProduct(this.product().id, productLike, this.imageFileList ?? undefined)
    );
  }

  onFilesChanged(event: Event){
    const fileList = (event.target as HTMLInputElement).files;
    this.imageFileList = fileList ?? null;
    const imageUrls = Array.from(fileList ?? []).map(file => URL.createObjectURL(file));

    this.tempImages.set(imageUrls);
  }
}
