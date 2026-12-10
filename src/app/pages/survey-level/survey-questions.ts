import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore, SurveyQuestionRow } from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { BarChartDatum, SectorBarChartCard } from '../../shared/sector-bar-chart-card';

type QuestionViewMode = 'table' | 'charts' | 'questionPie';
type QuestionSortField = 'question' | 'average';

@Component({
  selector: 'app-survey-questions-page',
  imports: [ReactiveFormsModule, MatIconModule, SectorBarChartCard, DarkTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      @if (viewMode() === 'charts') {
        <!-- Top Bar Chart: Questions Average -->
        <app-sector-bar-chart-card
          title="Questions Average"
          [bars]="questionBars"
          [isPercent]="true"
          [yTicks]="percentTicks"
        />

        <!-- Bottom 2-Column Pie Charts (Answered & Action Plan) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Answered Card -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 flex flex-col justify-between">
            <h2 class="text-[18px] font-bold text-[#111827]">Answered</h2>

            <div class="my-4 flex items-center justify-center">
              <svg class="w-[220px] h-[220px]" viewBox="0 0 240 240" role="img" aria-label="Answered percentage breakdown">
                <!-- Top-right Grey 40% (N/A) -->
                <g transform="translate(3, -1)">
                  <path
                    d="M 120 120 L 120 28 A 92 92 0 0 1 174.08 194.43 Z"
                    fill="#A3A3A3"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="169.5"
                    y="103.9"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="16"
                    font-weight="700"
                  >
                    40%
                  </text>
                </g>

                <!-- Bottom-left Green 60% (Answered) -->
                <g transform="translate(-3, 1)">
                  <path
                    d="M 120 120 L 174.08 194.43 A 92 92 0 1 1 120 28 Z"
                    fill="#14A34A"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="80.1"
                    y="133.0"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="16"
                    font-weight="700"
                  >
                    60%
                  </text>
                </g>
              </svg>
            </div>

            <div class="space-y-2 text-[12px] text-[#4B5563]">
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                <span>Answered</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#A3A3A3] shrink-0"></span>
                <span>N/A</span>
              </div>
            </div>
          </section>

          <!-- Action Plan Card -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 flex flex-col justify-between">
            <h2 class="text-[18px] font-bold text-[#111827]">Action Plan</h2>

            <div class="my-4 flex items-center justify-center">
              <svg class="w-[220px] h-[220px]" viewBox="0 0 240 240" role="img" aria-label="Action Plan coverage breakdown">
                <!-- Top-right Gold 40% (Has Action Plan) -->
                <g transform="translate(3, -1)">
                  <path
                    d="M 120 120 L 120 28 A 92 92 0 0 1 174.08 194.43 Z"
                    fill="#ECC94B"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="169.5"
                    y="103.9"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="16"
                    font-weight="700"
                  >
                    40%
                  </text>
                </g>

                <!-- Bottom-left Green 60% (Hasn't Action Plan) -->
                <g transform="translate(-3, 1)">
                  <path
                    d="M 120 120 L 174.08 194.43 A 92 92 0 1 1 120 28 Z"
                    fill="#14A34A"
                    class="transition-opacity hover:opacity-90 cursor-pointer"
                  />
                  <text
                    x="80.1"
                    y="133.0"
                    text-anchor="middle"
                    dominant-baseline="central"
                    fill="#FFFFFF"
                    font-size="16"
                    font-weight="700"
                  >
                    60%
                  </text>
                </g>
              </svg>
            </div>

            <div class="space-y-2 text-[12px] text-[#4B5563]">
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#14A34A] shrink-0"></span>
                <span>Hasn't Action Plan</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#ECC94B] shrink-0"></span>
                <span>Has Action Plan</span>
              </div>
            </div>
          </section>
        </div>
      } @else if (viewMode() === 'questionPie') {
        <!-- Single Question 4-Answer Breakdown Card (Survey_Level-stat-2_8b1643de.png) -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <h2 class="text-[18px] font-bold text-[#111827]">
            {{ selectedQuestion().fullQuestion }}
          </h2>

          <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-14 py-6">
            <svg class="w-[235px] h-[235px] shrink-0" viewBox="0 0 240 240" role="img" aria-label="Question answer distribution">
              <!-- Top-left Wedge: No (33.41%) - slightly offset top-left -->
              <g transform="translate(-4, -3)">
                <path
                  d="M 120 120 L 33.9 160.1 A 95 95 0 0 1 131.6 25.7 Z"
                  fill="#003B73"
                  class="transition-opacity hover:opacity-90 cursor-pointer"
                />
                <text x="80" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="14" font-weight="700">
                  33.41%
                </text>
              </g>

              <!-- Top-right Wedge: Yes (19.43%) -->
              <path
                d="M 120 120 L 136.5 26.4 A 95 95 0 0 1 214.9 115 Z"
                fill="#001B44"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text x="163" y="82" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="14" font-weight="700">
                19.43%
              </text>

              <!-- Bottom-right Wedge: Answer 4 (17.43%) -->
              <path
                d="M 120 120 L 214.9 115 A 95 95 0 0 1 161.6 205.4 Z"
                fill="#5E8EAD"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text x="167" y="149" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="14" font-weight="700">
                17.43%
              </text>

              <!-- Bottom-left Wedge: N/A (24.47%) -->
              <path
                d="M 120 120 L 161.6 205.4 A 95 95 0 0 1 36.2 164.8 Z"
                fill="#005A96"
                class="transition-opacity hover:opacity-90 cursor-pointer"
              />
              <text x="101" y="172" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="14" font-weight="700">
                24.47%
              </text>
            </svg>

            <div class="space-y-3 text-[12.5px] text-[#4B5563]">
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#001B44] shrink-0"></span>
                <span>Yes</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#003B73] shrink-0"></span>
                <span>No</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#005A96] shrink-0"></span>
                <span>N/A</span>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="w-3.5 h-3.5 rounded-[4px] bg-[#5E8EAD] shrink-0"></span>
                <span>Answer 4</span>
              </div>
            </div>
          </div>
        </section>
      } @else {
        <!-- Filter Bar -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <form [formGroup]="filterForm" class="flex-1 min-w-[200px]">
            <div class="relative w-full sm:w-[240px]">
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </mat-icon>
              <input
                type="text"
                formControlName="search"
                (input)="searchTerm.set(filterForm.controls.search.value)"
                placeholder="Search for..."
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-9 pr-3 text-[12.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF]"
              />
            </div>
          </form>

          <button
            type="button"
            (click)="resetFilters()"
            class="w-9 h-9 rounded-lg text-[#0D74FF] hover:bg-[#EFF6FF] inline-flex items-center justify-center transition-colors cursor-pointer"
            title="Reset filters"
            aria-label="Reset filters"
          >
            <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">refresh</mat-icon>
          </button>
        </div>

        <!-- Questions Table -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('question')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Question</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 whitespace-nowrap">
                    <button type="button" (click)="toggleSort('average')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                      <span>Average</span>
                      <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                    </button>
                  </th>
                  <th class="py-3.5 px-5 text-center whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
                @for (row of visibleRows(); track row.id) {
                  <tr class="hover:bg-[#F8FAFC] transition-colors">
                    <td class="py-3.5 px-5 font-medium whitespace-nowrap">
                      <app-dark-tooltip
                        [text]="row.fullQuestion"
                        [onlyWhenTruncated]="true"
                        placement="top-start"
                      >
                        <span class="block max-w-[280px] truncate cursor-default">{{ row.fullQuestion }}</span>
                      </app-dark-tooltip>
                    </td>
                    <td class="py-3.5 px-5 tabular-nums text-[#374151]">{{ row.average }}%</td>
                    <td class="py-3.5 px-5 text-center">
                      <button
                        type="button"
                        (click)="openQuestionPie(row)"
                        class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                        title="Show question answer chart"
                        aria-label="Show question answer chart"
                      >
                        <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">pie_chart_outline</mat-icon>
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination Footer -->
          <div class="px-5 py-3.5 border-t border-[#F1F3F7] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6B7280]">
            <div class="flex items-center gap-2.5">
              <span>Show</span>
              <select
                [value]="pageSize()"
                (change)="onPageSizeChange($event)"
                class="h-7 px-2 rounded-md border border-[#E2E6EE] bg-white text-[#111827] font-medium focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="10">10</option>
                <option value="5">5</option>
              </select>
              <span class="text-[#94A3B8]">Showing data {{ visibleRows().length }} entities of 256K entities</span>
            </div>

            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="activePage.set(1)"
                class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
                aria-label="Previous page"
              >
                &lsaquo;
              </button>
              @for (page of [1, 3, 4, 5]; track page) {
                <button
                  type="button"
                  (click)="activePage.set(page)"
                  [class]="
                    'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                    (activePage() === page
                      ? 'bg-[#0D74FF] text-white'
                      : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                  "
                >
                  {{ page }}
                </button>
              }
              <span class="px-1 text-[#94A3B8]">...</span>
              <button
                type="button"
                (click)="activePage.set(40)"
                [class]="
                  'w-7 h-7 rounded-md text-[12px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer ' +
                  (activePage() === 40
                    ? 'bg-[#0D74FF] text-white'
                    : 'border border-[#E2E6EE] text-[#4B5563] hover:bg-slate-50')
                "
              >
                40
              </button>
              <button
                type="button"
                (click)="nextPage()"
                class="w-7 h-7 rounded-md border border-[#E2E6EE] hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
                aria-label="Next page"
              >
                &rsaquo;
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class SurveyQuestionsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);

  readonly viewMode = signal<QuestionViewMode>('table');
  readonly selectedQuestion = signal<SurveyQuestionRow>(this.store.surveyQuestionRows[0]);
  readonly searchTerm = signal('');
  readonly sortField = signal<QuestionSortField>('question');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly percentTicks = ['100%', '90%', '80%', '70%', '60%', '50%', '40%', '30%', '20%', '10%', '0'];

  readonly questionBars: BarChartDatum[] = this.store.sectorStandardBars.map((b, i) => ({
    legendLabel: `Question ${i + 1}`,
    xLabel: `Question ${i + 1}`,
    value: b.value,
    color: b.color,
  }));

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.surveyQuestionRows.filter(
      (row) =>
        !query ||
        row.question.toLowerCase().includes(query) ||
        row.fullQuestion.toLowerCase().includes(query)
    );

    return [...filtered]
      .sort((a, b) => {
        const valA = a[field];
        const valB = b[field];
        if (typeof valA === 'number' && typeof valB === 'number') {
          return (valA - valB) * dir;
        }
        return String(valA).localeCompare(String(valB)) * dir;
      })
      .slice(0, this.pageSize());
  });

  ngOnInit(): void {
    this.syncHeader();
  }

  toggleChartsMode(): void {
    this.viewMode.set(this.viewMode() === 'table' ? 'charts' : 'table');
    this.syncHeader();
  }

  openQuestionPie(row: SurveyQuestionRow): void {
    this.selectedQuestion.set(row);
    this.viewMode.set('questionPie');
    this.syncHeader();
  }

  private syncHeader(): void {
    const mode = this.viewMode();
    if (mode === 'charts') {
      this.store.breadcrumbs.set([
        'Reports',
        'Survey Level',
        'Patient Sat...',
        'Infection Pr...',
        'Subdomain 1',
      ]);
      this.store.headerAction.set({
        label: 'Show Table',
        icon: 'table_chart',
        action: () => this.toggleChartsMode(),
      });
    } else {
      this.store.breadcrumbs.set([
        'Reports',
        'Survey Level',
        'Patient Sat...',
        'Infection Pre...',
        'Subdomain 1',
      ]);
      this.store.headerAction.set({
        label: mode === 'table' ? 'Show Chart' : 'Show Table',
        icon: mode === 'table' ? 'bar_chart' : 'table_chart',
        action: () => this.toggleChartsMode(),
      });
    }
  }

  toggleSort(field: QuestionSortField): void {
    if (this.sortField() === field) {
      this.sortAsc.update((v) => !v);
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.pageSize.set(Number(target.value) || 10);
  }

  nextPage(): void {
    this.activePage.update((p) => p + 1);
  }

  resetFilters(): void {
    this.filterForm.reset({ search: '' });
    this.searchTerm.set('');
  }
}
