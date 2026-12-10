import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Placement } from '@floating-ui/dom';
import { TooltipPortalService } from './tooltip-portal.service';

@Component({
  selector: 'app-dark-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative inline-block max-w-full align-middle',
  },
  template: `
    <span
      #triggerRef
      class="inline-block max-w-full align-middle"
      (mouseenter)="onShow()"
      (mouseleave)="onHide()"
      (focusin)="onShow()"
      (focusout)="onHide()"
    >
      <ng-content />
    </span>
  `,
})
export class DarkTooltip {
  private readonly portal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('triggerRef');

  readonly text = input.required<string>();
  readonly placement = input<'top' | 'top-start' | 'bottom' | 'bottom-start'>('top-start');
  readonly onlyWhenTruncated = input(false);

  constructor() {
    effect(() => {
      // Close immediately if the bound text changes while a tooltip is open/pending.
      this.text();
      this.portal.hide(this);
    });

    this.destroyRef.onDestroy(() => {
      this.portal.hide(this);
    });
  }

  onShow(): void {
    const triggerEl = this.triggerRef()?.nativeElement;
    if (!triggerEl) {
      return;
    }

    const targetEl = (triggerEl.firstElementChild as HTMLElement | null) ?? triggerEl;
    if (this.onlyWhenTruncated() && !this.isTruncated(targetEl, triggerEl)) {
      this.portal.hide(this);
      return;
    }

    const content = this.text().trim();
    if (!content) {
      this.portal.hide(this);
      return;
    }

    this.portal.scheduleShow(this, targetEl, content, {
      placement: this.placement() as Placement,
      delayMs: 150,
    });
  }

  onHide(): void {
    this.portal.hide(this);
  }

  private isTruncated(targetEl: HTMLElement, triggerEl: HTMLElement): boolean {
    return (
      targetEl.scrollWidth > targetEl.clientWidth ||
      triggerEl.scrollWidth > triggerEl.clientWidth
    );
  }
}
