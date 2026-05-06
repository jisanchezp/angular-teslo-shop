import { inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';

@Injectable({providedIn: 'root'})
export class PaginationState {
  protected activatedRoute = inject(ActivatedRoute);

  limit = signal<number>(9);
  currentPage = toSignal(
    this.activatedRoute.queryParamMap.pipe(
      map((q) => q.get('page') ? +q.get('page')! : 1),
      map(page => (isNaN(page) ? 1 : page) )
    ),
    {
      initialValue: 1
    }
  );
}
