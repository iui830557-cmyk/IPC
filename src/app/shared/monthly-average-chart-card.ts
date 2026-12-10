import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

interface LineSeries {
  label: string;
  color: string;
  points: string;
}

@Component({
  selector: 'app-monthly-average-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
      <h2 class="text-[18px] font-bold text-[#111827]">Monthly Average</h2>

      <!-- Legend -->
      <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-[#4B5563]">
        @for (item of seriesList(); track item.label + $index) {
          <button
            type="button"
            (mouseenter)="activeSeries.set($index)"
            (mouseleave)="activeSeries.set(null)"
            class="inline-flex items-center gap-1.5 cursor-pointer hover:text-[#111827] transition-opacity"
            [class.opacity-40]="activeSeries() !== null && activeSeries() !== $index"
          >
            <span
              class="w-3.5 h-3.5 rounded-[4px] shrink-0"
              [style.backgroundColor]="item.color"
            ></span>
            <span>{{ item.label }}</span>
          </button>
        }
      </div>

      <!-- Multi-Line SVG Plot -->
      <div class="mt-5 overflow-x-auto">
        <div class="min-w-[680px]">
          <div class="flex">
            <!-- Y-Axis Labels -->
            <div class="w-11 pr-2.5 flex flex-col justify-between text-right text-[11px] text-[#6B7280] tabular-nums h-[260px] -mt-2">
              @for (tick of yTicks; track tick) {
                <span>{{ tick }}</span>
              }
            </div>

            <!-- SVG Lines -->
            <div class="flex-1 h-[260px] relative">
              <svg
                class="w-full h-full overflow-visible"
                viewBox="0 0 880 260"
                preserveAspectRatio="none"
                role="img"
                aria-label="Monthly average trends"
              >
                @for (gridY of gridYs; track gridY) {
                  <line
                    x1="0"
                    [attr.y1]="gridY"
                    x2="880"
                    [attr.y2]="gridY"
                    stroke="#F4F6FA"
                    stroke-width="1"
                  />
                }

                @for (line of seriesList(); track line.label + $index) {
                  <polyline
                    fill="none"
                    [attr.stroke]="line.color"
                    [attr.stroke-width]="activeSeries() === $index ? 2.6 : 1.5"
                    [attr.opacity]="activeSeries() === null || activeSeries() === $index ? 1 : 0.2"
                    [attr.points]="line.points"
                    stroke-linejoin="round"
                    stroke-linecap="round"
                    class="transition-opacity duration-150 cursor-pointer"
                    (mouseenter)="activeSeries.set($index)"
                    (mouseleave)="activeSeries.set(null)"
                  />
                }
              </svg>
            </div>
          </div>

          <!-- X-Axis Month Labels -->
          <div class="flex mt-2">
            <div class="w-11 shrink-0"></div>
            <div class="flex-1 grid grid-cols-12 text-center text-[11px] font-medium text-[#111827]">
              @for (m of months; track m) {
                <span>{{ m }}</span>
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class MonthlyAverageChartCard {
  readonly labels = input.required<string[]>();
  readonly colors = input<string[]>([
    '#001B44',
    '#003366',
    '#00558E',
    '#5D8BA6',
    '#B5CCE0',
    '#0E3958',
    '#0A548E',
    '#29B29B',
    '#ECD054',
    '#ED583B',
  ]);

  readonly activeSeries = signal<number | null>(null);

  readonly yTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];
  readonly gridYs = [0, 26, 52, 78, 104, 130, 156, 182, 208, 234, 260];
  readonly months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Normalized 0..100 paths across Jan..Dec matching the exact silhouette of the Monthly Average screenshots
  private readonly rawPaths: [number, number][][] = [
    [[0, 0], [18, 4], [21, 22], [30, 16], [42, 46], [47, 32], [65, 96], [85, 16], [100, 100]],
    [[0, 0], [12, 10], [21, 55], [35, 96], [65, 96], [78, 35], [100, 100]],
    [[0, 0], [28, 3], [36, 18], [43, 3], [60, 56], [75, 36], [89, 71], [95, 58], [100, 86]],
    [[0, 0], [40, 77], [47, 32], [55, 50], [55, 71], [65, 63], [82, 42], [85, 67], [95, 51], [100, 100]],
    [[0, 0], [16, 28], [20, 20], [50, 76], [78, 28], [91, 28], [100, 57]],
    [[0, 0], [21, 22], [25, 54], [43, 91], [65, 96], [82, 96], [86, 88], [100, 100]],
    [[0, 0], [10, 56], [35, 96], [47, 91], [65, 96], [82, 96], [86, 88], [100, 100]],
    [[0, 0], [21, 50], [26, 73], [43, 91], [54, 99], [65, 96], [86, 88], [100, 102]],
    [[0, 0], [5, 34], [21, 50], [22, 91], [43, 91], [65, 96], [76, 100], [86, 88], [100, 100]],
    [[0, 0], [8, 24], [21, 50], [38, 59], [43, 91], [56, 88], [60, 96], [65, 96], [78, 70], [86, 88], [100, 100]],
  ];

  readonly seriesList = computed<LineSeries[]>(() => {
    const lbls = this.labels();
    const cols = this.colors();
    return lbls.map((label, idx) => {
      const pts = (this.rawPaths[idx] ?? this.rawPaths[0])
        .map(([xp, yp]) => {
          const x = ((xp / 100) * 860 + 10).toFixed(1);
          const y = Math.max(0, 260 - (yp / 100) * 260).toFixed(1);
          return `${x},${y}`;
        })
        .join(' ');
      return {
        label,
        color: cols[idx % cols.length],
        points: pts,
      };
    });
  });
}
