import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import {
  Placement,
  arrow,
  computePosition,
  flip,
  limitShift,
  offset,
  shift,
} from '@floating-ui/dom';
import { filter } from 'rxjs';

export interface TooltipShowOptions {
  placement?: Placement;
  delayMs?: number;
}

export interface TooltipDetailEntry {
  label: string;
  value: string;
}

@Injectable({ providedIn: 'root' })
export class TooltipPortalService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private tooltipEl: HTMLDivElement | null = null;
  private textEl: HTMLSpanElement | null = null;
  private arrowEl: HTMLSpanElement | null = null;
  private detailTooltipEl: HTMLDivElement | null = null;
  private detailListEl: HTMLDivElement | null = null;
  private detailArrowEl: HTMLSpanElement | null = null;
  private showTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingOwner: object | null = null;
  private activeOwner: object | null = null;
  private listenersAttached = false;
  private renderToken = 0;

  private readonly onViewportChange = (): void => {
    this.hide();
  };

  constructor() {
    if (this.isBrowser) {
      this.router.events
        .pipe(
          filter((event): event is NavigationEnd => event instanceof NavigationEnd),
          takeUntilDestroyed(),
        )
        .subscribe(() => {
          this.hide();
        });
    }
  }

  scheduleShow(
    owner: object,
    referenceEl: HTMLElement,
    text: string,
    options: TooltipShowOptions = {},
  ): void {
    if (!this.isBrowser) {
      return;
    }

    const trimmed = text.trim();
    if (!trimmed) {
      this.hide(owner);
      return;
    }

    if (this.showTimer !== null) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }

    if (this.activeOwner && this.activeOwner !== owner) {
      this.hideTooltipElement();
      this.activeOwner = null;
    }

    this.renderToken++;
    this.pendingOwner = owner;
    this.attachListeners();

    const delayMs = options.delayMs ?? 150;
    if (delayMs <= 0) {
      void this.present(owner, referenceEl, trimmed, options);
      return;
    }

    this.showTimer = setTimeout(() => {
      this.showTimer = null;
      void this.present(owner, referenceEl, trimmed, options);
    }, delayMs);
  }

  scheduleShowDetails(
    owner: object,
    referenceEl: HTMLElement,
    entries: TooltipDetailEntry[],
    options: TooltipShowOptions = {},
  ): void {
    if (!this.isBrowser) {
      return;
    }

    if (entries.length === 0) {
      this.hide(owner);
      return;
    }

    if (this.showTimer !== null) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }

    if (this.activeOwner && this.activeOwner !== owner) {
      this.hideTooltipElement();
      this.activeOwner = null;
    }

    this.renderToken++;
    this.pendingOwner = owner;
    this.attachListeners();

    const delayMs = options.delayMs ?? 300;
    if (delayMs <= 0) {
      void this.presentDetails(owner, referenceEl, entries, options);
      return;
    }

    this.showTimer = setTimeout(() => {
      this.showTimer = null;
      void this.presentDetails(owner, referenceEl, entries, options);
    }, delayMs);
  }

  hide(owner?: object): void {
    if (!this.isBrowser) {
      return;
    }

    if (owner && this.pendingOwner !== owner && this.activeOwner !== owner) {
      return;
    }

    if (this.showTimer !== null) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }

    this.renderToken++;
    this.pendingOwner = null;
    this.activeOwner = null;
    this.hideTooltipElement();
    this.detachListeners();
  }

  private getViewportBoundary(): { x: number; y: number; width: number; height: number } {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aside = this.doc.querySelector('app-dashboard-shell aside');
    let leftEdge = 0;
    if (aside) {
      const rect = aside.getBoundingClientRect();
      if (rect.width > 0 && rect.right > 0 && rect.left <= 4 && rect.right < vw * 0.6) {
        leftEdge = rect.right;
      }
    }

    return {
      x: leftEdge,
      y: 0,
      width: Math.max(0, vw - leftEdge),
      height: vh,
    };
  }

  private async present(
    owner: object,
    referenceEl: HTMLElement,
    text: string,
    options: TooltipShowOptions,
  ): Promise<void> {
    if (this.pendingOwner !== owner || !referenceEl.isConnected) {
      return;
    }

    this.hideDetailTooltipElement();

    const { tooltipEl, textEl, arrowEl } = this.ensureElements();
    textEl.textContent = text;
    tooltipEl.style.visibility = 'hidden';
    tooltipEl.style.left = '0px';
    tooltipEl.style.top = '0px';

    if (!tooltipEl.isConnected) {
      this.doc.body.appendChild(tooltipEl);
    }

    const boundary = this.getViewportBoundary();
    const token = ++this.renderToken;
    const placement = options.placement ?? 'top-start';

    const {
      x,
      y,
      placement: finalPlacement,
      middlewareData,
    } = await computePosition(referenceEl, tooltipEl, {
      strategy: 'fixed',
      placement,
      middleware: [
        offset(6),
        flip({
          boundary,
          padding: 16,
        }),
        shift({
          boundary,
          padding: 16,
          limiter: limitShift(),
        }),
        arrow({
          element: arrowEl,
          padding: 10,
        }),
      ],
    });

    if (token !== this.renderToken || this.pendingOwner !== owner || !referenceEl.isConnected) {
      return;
    }

    tooltipEl.style.left = `${Math.round(x)}px`;
    tooltipEl.style.top = `${Math.round(y)}px`;

    const side = finalPlacement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
    const staticSideMap: Record<'top' | 'bottom' | 'left' | 'right', 'bottom' | 'top' | 'right' | 'left'> = {
      top: 'bottom',
      bottom: 'top',
      left: 'right',
      right: 'left',
    };
    const staticSide = staticSideMap[side] ?? 'bottom';
    const arrowData = middlewareData.arrow;

    Object.assign(arrowEl.style, {
      left: arrowData?.x != null ? `${Math.round(arrowData.x)}px` : '',
      top: arrowData?.y != null ? `${Math.round(arrowData.y)}px` : '',
      right: '',
      bottom: '',
      [staticSide]: '-4px',
    });

    tooltipEl.style.visibility = 'visible';
    this.activeOwner = owner;
  }

  private async presentDetails(
    owner: object,
    referenceEl: HTMLElement,
    entries: TooltipDetailEntry[],
    options: TooltipShowOptions,
  ): Promise<void> {
    if (this.pendingOwner !== owner || !referenceEl.isConnected) {
      return;
    }

    this.hidePlainTooltipElement();

    const { detailTooltipEl, detailListEl, detailArrowEl } = this.ensureDetailElements();
    detailListEl.replaceChildren();
    for (const entry of entries) {
      const row = this.doc.createElement('div');
      row.className = 'grid grid-cols-[62px_1fr] gap-x-2.5 items-baseline';

      const labelEl = this.doc.createElement('span');
      labelEl.className = 'text-[11px] font-normal text-[#6B7280] shrink-0';
      labelEl.textContent = entry.label;

      const valueEl = this.doc.createElement('span');
      valueEl.className = 'text-[11.5px] font-medium text-[#111827] whitespace-normal break-words';
      valueEl.textContent = entry.value;

      row.appendChild(labelEl);
      row.appendChild(valueEl);
      detailListEl.appendChild(row);
    }

    detailTooltipEl.style.visibility = 'hidden';
    detailTooltipEl.style.left = '0px';
    detailTooltipEl.style.top = '0px';

    if (!detailTooltipEl.isConnected) {
      this.doc.body.appendChild(detailTooltipEl);
    }

    const boundary = this.getViewportBoundary();
    const token = ++this.renderToken;
    const placement = options.placement ?? 'left-start';

    const {
      x,
      y,
      placement: finalPlacement,
      middlewareData,
    } = await computePosition(referenceEl, detailTooltipEl, {
      strategy: 'fixed',
      placement,
      middleware: [
        offset(8),
        flip({
          boundary,
          padding: 12,
          fallbackPlacements: ['top-start', 'bottom-start', 'right-start'],
        }),
        shift({
          boundary,
          padding: 12,
          limiter: limitShift(),
        }),
        arrow({
          element: detailArrowEl,
          padding: 12,
        }),
      ],
    });

    if (token !== this.renderToken || this.pendingOwner !== owner || !referenceEl.isConnected) {
      return;
    }

    detailTooltipEl.style.left = `${Math.round(x)}px`;
    detailTooltipEl.style.top = `${Math.round(y)}px`;

    const side = finalPlacement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
    const staticSideMap: Record<'top' | 'bottom' | 'left' | 'right', 'bottom' | 'top' | 'right' | 'left'> = {
      top: 'bottom',
      bottom: 'top',
      left: 'right',
      right: 'left',
    };
    const staticSide = staticSideMap[side] ?? 'right';
    const arrowData = middlewareData.arrow;

    Object.assign(detailArrowEl.style, {
      left: arrowData?.x != null ? `${Math.round(arrowData.x)}px` : '',
      top: arrowData?.y != null ? `${Math.round(arrowData.y)}px` : '',
      right: '',
      bottom: '',
      [staticSide]: '-5px',
    });

    detailTooltipEl.style.visibility = 'visible';
    this.activeOwner = owner;
  }

  private ensureElements(): {
    tooltipEl: HTMLDivElement;
    textEl: HTMLSpanElement;
    arrowEl: HTMLSpanElement;
  } {
    if (!this.tooltipEl || !this.textEl || !this.arrowEl) {
      const tooltipEl = this.doc.createElement('div');
      tooltipEl.setAttribute('role', 'tooltip');
      tooltipEl.className =
        'fixed z-[9999] px-4 py-2 rounded-[8px] bg-[#0F1115] text-white text-[12.5px] font-normal leading-snug shadow-[0_8px_22px_rgba(15,17,21,0.3)] pointer-events-none max-w-[360px] w-max whitespace-normal break-words';

      const textEl = this.doc.createElement('span');
      const arrowEl = this.doc.createElement('span');
      arrowEl.setAttribute('aria-hidden', 'true');
      arrowEl.className =
        'absolute w-2.5 h-2.5 bg-[#0F1115] rotate-45 rounded-[1px] pointer-events-none';

      tooltipEl.appendChild(textEl);
      tooltipEl.appendChild(arrowEl);

      this.tooltipEl = tooltipEl;
      this.textEl = textEl;
      this.arrowEl = arrowEl;
    }

    return {
      tooltipEl: this.tooltipEl,
      textEl: this.textEl,
      arrowEl: this.arrowEl,
    };
  }

  private ensureDetailElements(): {
    detailTooltipEl: HTMLDivElement;
    detailListEl: HTMLDivElement;
    detailArrowEl: HTMLSpanElement;
  } {
    if (!this.detailTooltipEl || !this.detailListEl || !this.detailArrowEl) {
      const detailTooltipEl = this.doc.createElement('div');
      detailTooltipEl.setAttribute('role', 'tooltip');
      detailTooltipEl.setAttribute('data-alert-detail-tooltip', 'true');
      detailTooltipEl.className =
        'fixed z-[9999] px-3.5 py-2.5 rounded-xl bg-white border border-[#EAEDF2] shadow-[0_12px_28px_rgba(15,23,42,0.14)] pointer-events-none w-[340px] max-w-[calc(100vw-24px)]';

      const detailListEl = this.doc.createElement('div');
      detailListEl.className = 'space-y-1.5 leading-snug';

      const detailArrowEl = this.doc.createElement('span');
      detailArrowEl.setAttribute('aria-hidden', 'true');
      detailArrowEl.className =
        'absolute w-2.5 h-2.5 bg-white border border-[#EAEDF2] rotate-45 rounded-[1px] pointer-events-none';

      detailTooltipEl.appendChild(detailListEl);
      detailTooltipEl.appendChild(detailArrowEl);

      this.detailTooltipEl = detailTooltipEl;
      this.detailListEl = detailListEl;
      this.detailArrowEl = detailArrowEl;
    }

    return {
      detailTooltipEl: this.detailTooltipEl,
      detailListEl: this.detailListEl,
      detailArrowEl: this.detailArrowEl,
    };
  }

  private hidePlainTooltipElement(): void {
    if (this.tooltipEl) {
      this.tooltipEl.style.visibility = 'hidden';
      if (this.tooltipEl.isConnected) {
        this.tooltipEl.remove();
      }
    }
  }

  private hideDetailTooltipElement(): void {
    if (this.detailTooltipEl) {
      this.detailTooltipEl.style.visibility = 'hidden';
      if (this.detailTooltipEl.isConnected) {
        this.detailTooltipEl.remove();
      }
    }
  }

  private hideTooltipElement(): void {
    this.hidePlainTooltipElement();
    this.hideDetailTooltipElement();
  }

  private attachListeners(): void {
    if (this.listenersAttached) {
      return;
    }
    this.listenersAttached = true;
    window.addEventListener('scroll', this.onViewportChange, { capture: true, passive: true });
    window.addEventListener('resize', this.onViewportChange, { passive: true });
  }

  private detachListeners(): void {
    if (!this.listenersAttached) {
      return;
    }
    this.listenersAttached = false;
    window.removeEventListener('scroll', this.onViewportChange, { capture: true });
    window.removeEventListener('resize', this.onViewportChange);
  }
}
