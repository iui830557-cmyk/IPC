import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { CriticalAlertDetailRow, HealthTrackStore } from '../../data/health-track.store';

type DetailSortField = 'hospital' | 'division' | 'survey' | 'question' | 'surveyor' | 'date';

@Component({
  selector: 'app-critical-alert-details-page',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-4">
      <!-- Top Filter Bar Card -->
      <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <form [formGroup]="filterForm" class="flex flex-wrap items-center gap-3 flex-1">
          <div class="relative w-full sm:w-[220px]">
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

          <div class="relative w-full sm:w-[140px]">
            <input
              type="text"
              formControlName="date"
              (input)="dateFilter.set(filterForm.controls.date.value)"
              placeholder="Date"
              class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-9 text-[12.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF]"
            />
            <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              calendar_today
            </mat-icon>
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

      <!-- Alert Hospital Details Table Card -->
      <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('hospital')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Hospital</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('division')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Division</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('survey')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Survey</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('question')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Question</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('surveyor')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Surveyor</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">
                  <button type="button" (click)="toggleSort('date')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                    <span>Date</span>
                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                  </button>
                </th>
                <th class="py-3.5 px-4 whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F1F3F7] text-[13px] text-[#111827]">
              @for (row of visibleRows(); track row.hospital) {
                <tr class="hover:bg-[#F8FAFC] transition-colors">
                  <td class="py-3.5 px-4 font-medium whitespace-nowrap">{{ row.hospital }}</td>
                  <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">{{ row.division }}</td>
                  <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">{{ row.survey }}</td>
                  <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">{{ row.question }}</td>
                  <td class="py-3.5 px-4 text-[#374151] whitespace-nowrap">{{ row.surveyor }}</td>
                  <td class="py-3.5 px-4 text-[#374151] tabular-nums whitespace-nowrap">{{ row.date }}</td>
                  <td class="py-3.5 px-4 whitespace-nowrap">
                    <button
                      type="button"
                      (click)="openSurveyDetails(row)"
                      class="text-[#0D74FF] hover:text-[#0A62DC] underline font-medium cursor-pointer"
                    >
                      Survey
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-10 text-center text-[13px] text-[#7E869A]">
                    No hospital alert entries match your filter.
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
    </div>
  `,
})
export class CriticalAlertDetailsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly searchTerm = signal('');
  readonly dateFilter = signal('');
  readonly sortField = signal<DetailSortField>('hospital');
  readonly sortAsc = signal(true);
  readonly pageSize = signal(10);
  readonly activePage = signal(1);

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
  });

  readonly visibleRows = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const dateQ = this.dateFilter().trim().toLowerCase();
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;

    const filtered = this.store.alertDetailsRows.filter((row) => {
      const matchesText =
        !query ||
        row.hospital.toLowerCase().includes(query) ||
        row.division.toLowerCase().includes(query) ||
        row.survey.toLowerCase().includes(query) ||
        row.surveyor.toLowerCase().includes(query);
      const matchesDate = !dateQ || row.date.toLowerCase().includes(dateQ);
      return matchesText && matchesDate;
    });

    return [...filtered]
      .sort((a, b) => a[field].localeCompare(b[field]) * dir)
      .slice(0, this.pageSize());
  });

  ngOnInit(): void {
    const alertTitle =
      this.route.snapshot.queryParamMap.get('alert') || 'Zero stock of safety supplies';
    this.store.breadcrumbs.set(['Reports', 'Overview', 'Critical alerts', alertTitle]);
    this.store.headerAction.set(null);
  }

  toggleSort(field: DetailSortField): void {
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
    this.filterForm.reset({ search: '', date: '' });
    this.searchTerm.set('');
    this.dateFilter.set('');
    this.activePage.set(1);
  }

  openSurveyDetails(row: CriticalAlertDetailRow): void {
    void row;
    this.router.navigateByUrl('/survey-details');
  }
}
