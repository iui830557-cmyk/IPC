import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { DateRangePicker } from './date-range-picker';
import { TooltipPortalService } from './tooltip-portal.service';

export interface BarChartDatum {
  legendLabel: string;
  xLabel: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-sector-bar-chart-card',
  imports: [DateRangePicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-[18px] font-bold text-[#111827]">{{ title() }}</h2>
        <div class="w-[145px]">
          <app-date-range-picker
            [value]="dateValue()"
            (valueChange)="dateValue.set($event)"
            heightClass="h-9"
          />
        </div>
      </div>

      <!-- Legend -->
      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-[#4B5563]">
        @for (bar of bars(); track bar.legendLabel + $index) {
          <div class="inline-flex items-center gap-1.5">
            <span
              class="w-3.5 h-3.5 rounded-[4px] shrink-0"
              [style.backgroundColor]="bar.color"
            ></span>
            <span>{{ bar.legendLabel }}</span>
          </div>
        }
      </div>

      <!-- Plot Area -->
      <div class="mt-6 overflow-x-auto">
        <div class="min-w-[680px] relative pt-2 pb-1">
          <div class="flex">
            <!-- Y-Axis Ticks -->
            <div class="w-11 pr-2.5 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[270px] -mt-2">
              @for (tick of yTicks(); track tick) {
                <span>{{ tick }}</span>
              }
            </div>

            <!-- Bars -->
            <div class="flex-1 grid grid-cols-10 gap-3 items-end h-[270px] px-2">
              @for (bar of bars(); track bar.xLabel + $index) {
                <div class="h-full flex flex-col justify-end items-center relative">
                  <button
                    type="button"
                    (mouseenter)="onBarEnter($event, bar)"
                    (mouseleave)="onBarLeave()"
                    (focus)="onBarEnter($event, bar)"
                    (blur)="onBarLeave()"
                    class="w-6 sm:w-7 rounded-t-[4px] transition-opacity duration-150 hover:opacity-85 cursor-pointer"
                    [style.height.%]="barHeightPercent(bar.value)"
                    [style.backgroundColor]="bar.color"
                    [attr.aria-label]="bar.legendLabel + ': ' + bar.value"
                  ></button>
                </div>
              }
            </div>
          </div>

          <!-- X-Axis Labels -->
          <div class="flex mt-2.5">
            <div class="w-11 shrink-0"></div>
            <div class="flex-1 grid grid-cols-10 gap-2 px-2 text-center">
              @for (bar of bars(); track bar.xLabel + $index) {
                <span class="text-[11px] font-medium text-[#111827] truncate" [title]="bar.xLabel">
                  {{ bar.xLabel }}
                </span>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class SectorBarChartCard {
  private readonly portal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input.required<string>();
  readonly bars = input.required<BarChartDatum[]>();
  readonly maxValue = input(100);
  readonly isPercent = input(false);
  readonly yTicks = input<(string | number)[]>([100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]);

  readonly dateValue = signal('');

  readonly computedScaleMax = computed(() => Math.max(this.maxValue(), 1));

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.portal.hide(this);
    });
  }

  onBarEnter(event: Event, bar: BarChartDatum): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) {
      return;
    }
    const label = bar.legendLabel || bar.xLabel;
    const valueText = `${bar.value}${this.isPercent() ? '%' : ''}`;
    this.portal.scheduleShow(this, target, `${label}: ${valueText}`, {
      placement: 'top',
      delayMs: 150,
    });
  }

  onBarLeave(): void {
    this.portal.hide(this);
  }

  barHeightPercent(value: number): number {
    const max = this.computedScaleMax();
    return Math.min(100, Math.max(2, (value / max) * 100));
  }
}
