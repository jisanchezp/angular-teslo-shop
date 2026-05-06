import { Pipe, PipeTransform } from '@angular/core';
import { environment } from 'src/environments/environment';

const baseUrl = environment.api.baseUrl;
const fileUrl = environment.api.productImage;
const imgBaseUrl = `${baseUrl}${fileUrl}/`;

@Pipe({
  name: 'productImage'
})
export class ProductImagePipe implements PipeTransform {
  transform(value: string | string[] | null): string {
    if (value === null){
      return './assets/imgs/no-image.jpg';
    }

    if (typeof value === 'string' && value.startsWith('blob:')) {
      return value;
    }

    if (typeof value === 'string'){
      return `${imgBaseUrl}${value as string}`;
    }

    const image = value.at(0);

    if (!image) {
      return './assets/imgs/no-image.jpg';
    }

    return `${imgBaseUrl}${image}`;
  }
}
