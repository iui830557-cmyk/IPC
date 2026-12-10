import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  CriticalAlertRecord,
  EMPTY_OVERVIEW_FILTER,
  HealthTrackStore,
  LatestSurveyRow,
  OverviewFilterState,
} from '../../data/health-track.store';
import { DarkTooltip } from '../../shared/dark-tooltip';
import { DateRangePicker } from '../../shared/date-range-picker';
import { SearchableSelect } from '../../shared/searchable-select';
import { TooltipPortalService } from '../../shared/tooltip-portal.service';

type SortField = 'survey' | 'surveyor' | 'submittedAt' | 'relatedTo' | 'score';

@Component({
  selector: 'app-overview-page',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, DarkTooltip, DateRangePicker, SearchableSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-1 xl:grid-cols-[1fr_272px] gap-4 items-start">
      <!-- Main Left Column -->
      <div class="min-w-0 space-y-4">
        <!-- 3x3 KPI Metric Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <!-- 1. Total Surveys -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Surveys</span>
              <span class="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0D74FF] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">assignment</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">1234</div>
          </div>

          <!-- 2. Completed -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Completed</span>
              <span class="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#10B981] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">assignment_turned_in</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">1000</div>
          </div>

          <!-- 3. Pending -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Pending</span>
              <span class="w-8 h-8 rounded-lg bg-[#FEFCE8] text-[#EAB308] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">edit_note</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">234</div>
          </div>

          <!-- 4. Surveyors -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Surveyors</span>
              <span class="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#F59E0B] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">group</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">23</div>
          </div>

          <!-- 5. Total Av. Percentage -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Av. Percentage</span>
              <span class="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#F97316] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">percent</mat-icon>
              </span>
            </div>
            <div class="flex items-baseline gap-2.5 mt-2">
              <span class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight">69.9%</span>
              <span class="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#10B981] tabular-nums">
                <span>&#9650;</span> +1.6 vs 2025
              </span>
            </div>
          </div>

          <!-- 6. Gap to target -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Gap to target</span>
              <span class="w-8 h-8 rounded-lg bg-[#FDF2F8] text-[#EC4899] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">gps_fixed</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">0.1 pt</div>
          </div>

          <!-- 7. Facilities inspected -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Facilities inspected</span>
              <span class="w-8 h-8 rounded-lg bg-[#F5F3FF] text-[#8B5CF6] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">apartment</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">29</div>
          </div>

          <!-- 8. Facilities meet target -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Facilities meet target</span>
              <span class="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#10B981] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">verified</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">14</div>
          </div>

          <!-- 9. Facilities below target -->
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Facilities below target</span>
              <span class="w-8 h-8 rounded-lg bg-[#FEF2F2] text-[#EF4444] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">warning_amber</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">15</div>
          </div>
        </div>

        <!-- Middle 2-Column Row: Hospitals vs target + Critical alerts -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Hospitals vs target -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-4 flex flex-col justify-between">
            <div>
              <h2 class="text-[13.5px] font-medium text-[#7E869A]">Facilities vs target (&ge; 70%)</h2>

              <!-- Segmented Tabs -->
              <div class="mt-3 p-1 bg-[#F4F6F9] rounded-xl grid grid-cols-2 gap-1">
                <button
                  type="button"
                  (click)="setTargetTab('below')"
                  [class]="
                    'py-1.5 px-3 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ' +
                    (targetTab() === 'below'
                      ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'text-[#6B7280] hover:text-[#111827]')
                  "
                >
                  Below Target
                </button>
                <button
                  type="button"
                  (click)="setTargetTab('meets')"
                  [class]="
                    'py-1.5 px-3 rounded-lg text-[12px] font-semibold transition-all cursor-pointer ' +
                    (targetTab() === 'meets'
                      ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'text-[#6B7280] hover:text-[#111827]')
                  "
                >
                  Meets Target
                </button>
              </div>

              <!-- Progress Bars -->
              <div class="mt-4 space-y-3.5">
                @for (item of visibleHospitals(); track item.name) {
                  <div>
                    <div class="flex items-center justify-between text-[12px] mb-1.5">
                      <span class="font-semibold text-[#111827]">{{ item.name }}</span>
                      <span
                        [class]="
                          'font-bold tabular-nums ' +
                          (targetTab() === 'below' ? 'text-[#DC2626]' : 'text-[#16A34A]')
                        "
                      >
                        {{ item.percentage }}%
                      </span>
                    </div>
                    <div class="relative h-[5px] bg-[#E5E7EB] rounded-full">
                      <div
                        class="h-full rounded-full transition-all duration-300"
                        [style.width.%]="item.percentage"
                        [class.bg-[#DC2626]]="targetTab() === 'below'"
                        [class.bg-[#16A34A]]="targetTab() === 'meets'"
                      ></div>
                      <!-- 70% Target Threshold Tick -->
                      <span
                        class="absolute top-1/2 -translate-y-1/2 left-[70%] w-[1.5px] h-3 bg-[#94A3B8]"
                        title="Target 70%"
                      ></span>
                    </div>
                  </div>
                }
              </div>
            </div>

            <!-- Small Pagination -->
            <div class="mt-5 flex items-center justify-center gap-1.5">
              <button
                type="button"
                (click)="hospitalPage.set(1)"
                class="w-6 h-6 rounded border border-[#E5E7EB] text-[#6B7280] hover:bg-slate-50 inline-flex items-center justify-center text-[11px] cursor-pointer"
                aria-label="Previous page"
              >
                &lsaquo;
              </button>
              <button
                type="button"
                (click)="hospitalPage.set(1)"
                [class]="
                  'w-6 h-6 rounded text-[11px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer ' +
                  (hospitalPage() === 1
                    ? 'bg-[#0D74FF] text-white'
                    : 'border border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50')
                "
              >
                1
              </button>
              <button
                type="button"
                (click)="hospitalPage.set(2)"
                [class]="
                  'w-6 h-6 rounded text-[11px] font-semibold inline-flex items-center justify-center transition-colors cursor-pointer ' +
                  (hospitalPage() === 2
                    ? 'bg-[#0D74FF] text-white'
                    : 'border border-[#E5E7EB] text-[#4B5563] hover:bg-slate-50')
                "
              >
                2
              </button>
              <button
                type="button"
                (click)="hospitalPage.set(2)"
                class="w-6 h-6 rounded border border-[#E5E7EB] text-[#6B7280] hover:bg-slate-50 inline-flex items-center justify-center text-[11px] cursor-pointer"
                aria-label="Next page"
              >
                &rsaquo;
              </button>
            </div>
          </section>

          <!-- Critical Alerts Card -->
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-4 flex flex-col">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-[14px] font-bold text-[#1E2B58]">Critical alerts</h2>
              <a
                routerLink="/overview/critical-alerts"
                class="text-[12.5px] font-medium text-[#0D74FF] underline hover:text-[#0A62DC] transition-colors"
              >
                View all
              </a>
            </div>

            <div class="mt-3 space-y-2.5">
              @for (alert of topCriticalAlerts(); track alert.id) {
                <button
                  type="button"
                  (mouseenter)="showAlertTooltip(alert, $event)"
                  (mouseleave)="hideAlertTooltip(alert)"
                  (focusin)="showAlertTooltip(alert, $event)"
                  (focusout)="hideAlertTooltip(alert)"
                  (click)="openAlertDetails(alert)"
                  class="w-full text-left group cursor-pointer rounded-xl p-1.5 -mx-1.5 hover:bg-[#F8FAFC] transition-colors block"
                >
                  <span class="flex items-start justify-between gap-2">
                    <span class="flex items-start gap-2.5 min-w-0">
                      <mat-icon class="!text-[18px] !w-[18px] !h-[18px] !text-[#EF4444] shrink-0 mt-0.5">
                        warning_amber
                      </mat-icon>
                      <span class="text-[12.5px] font-medium text-[#111827] group-hover:text-[#0D74FF] transition-colors leading-snug">
                        {{ alert.ruleName }}
                      </span>
                    </span>
                    <span class="text-[11px] font-normal text-[#6B7280] whitespace-nowrap shrink-0 tabular-nums mt-0.5">
                      {{ alert.raisedAt }}
                    </span>
                  </span>
                  <span class="flex flex-col gap-[4px] ml-7 mt-1.5 px-3 py-2 bg-[#F3F4F6] group-hover:bg-[#EFF6FF] rounded-md transition-colors min-w-0">
                    <span class="block text-[12px] font-medium text-[#111827] truncate">
                      {{ alert.hospital }}
                    </span>
                    <span class="block text-[11px] font-normal text-[#6B7280] truncate">
                      {{ alert.questionText }}
                    </span>
                  </span>
                </button>
              }
            </div>
          </section>
        </div>

        <!-- Bottom Section: Lastest Surveys -->
        <section>
          <h2 class="text-[17px] font-bold text-[#1E2B58] mb-3 mt-1">Lastest Surveys</h2>
          <div class="bg-white rounded-2xl border border-[#EAEDF2] overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-[#EAEDF2] text-[12.5px] font-medium text-[#4B5563]">
                    <th class="py-3.5 px-4 whitespace-nowrap">
                      <button type="button" (click)="toggleSort('survey')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                        <span>Survey</span>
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
                      <button type="button" (click)="toggleSort('submittedAt')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                        <span>Submitted at</span>
                        <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                      </button>
                    </th>
                    <th class="py-3.5 px-4 whitespace-nowrap">
                      <button type="button" (click)="toggleSort('relatedTo')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                        <span>Related to</span>
                        <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                      </button>
                    </th>
                    <th class="py-3.5 px-4 whitespace-nowrap">
                      <button type="button" (click)="toggleSort('score')" class="inline-flex items-center gap-1.5 hover:text-[#111827] cursor-pointer">
                        <span>Score</span>
                        <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">swap_vert</mat-icon>
                      </button>
                    </th>
                    <th class="py-3.5 px-4 text-center whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#F1F3F7] text-[12.5px] text-[#111827]">
                  @for (row of sortedLatestSurveys(); track row.id) {
                    <tr class="hover:bg-[#F8FAFC] transition-colors">
                      <td class="py-3.5 px-4 whitespace-nowrap font-medium">
                        <app-dark-tooltip text="Patient Satisfaction" [placement]="$first ? 'bottom' : 'top'">
                          <span class="cursor-default">{{ row.survey }}</span>
                        </app-dark-tooltip>
                      </td>
                      <td class="py-3.5 px-4 whitespace-nowrap text-[#374151]">
                        <app-dark-tooltip [text]="fullSurveyor(row)" [placement]="$first ? 'bottom' : 'top'">
                          <span class="cursor-default">{{ row.surveyor }}</span>
                        </app-dark-tooltip>
                      </td>
                      <td class="py-3.5 px-4 whitespace-nowrap text-[#374151] tabular-nums">{{ row.submittedAt }}</td>
                      <td class="py-3.5 px-4 whitespace-nowrap text-[#374151]">
                        <app-dark-tooltip [text]="fullRelatedTo(row)" [placement]="$first ? 'bottom' : 'top'">
                          <span class="cursor-default">{{ row.relatedTo }}</span>
                        </app-dark-tooltip>
                      </td>
                      <td class="py-3.5 px-4 whitespace-nowrap font-medium tabular-nums">{{ row.score }}</td>
                      <td class="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          (click)="inspectSurvey(row)"
                          class="w-7 h-7 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                          title="View survey details"
                          aria-label="View survey details"
                        >
                          <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">visibility</mat-icon>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <!-- Right Filter Panel -->
      <aside class="bg-white rounded-2xl border border-[#EAEDF2] p-4 xl:sticky xl:top-[84px] flex flex-col justify-between min-h-[540px]">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-[14px] font-bold text-[#1E2B58]">Filter</h2>
            <button
              type="button"
              (click)="resetFilters()"
              class="text-[11.5px] font-medium text-[#0D74FF] hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <form [formGroup]="filterForm" (ngSubmit)="applyFilter()" class="space-y-3.5">
            <div>
              <label for="overview-date" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Date</label>
              <app-date-range-picker
                inputId="overview-date"
                placeholder="dd/mm/yyyy - dd/mm/yyyy"
                [value]="dateValue()"
                (valueChange)="onDateChange($event)"
              />
            </div>

            <div>
              <label for="overview-sector" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Sector</label>
              <app-searchable-select
                inputId="overview-sector"
                placeholder="Enter sector name..."
                [options]="sectorOptions()"
                [value]="sectorValue()"
                (valueChange)="onSectorChange($event)"
              />
            </div>

            <div>
              <label for="overview-governorate" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Governorate</label>
              <app-searchable-select
                inputId="overview-governorate"
                placeholder="Enter governorate name..."
                [options]="governorateOptions()"
                [value]="governorateValue()"
                (valueChange)="onGovernorateChange($event)"
              />
            </div>

            <div>
              <label for="overview-facility" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Facilities</label>
              <app-searchable-select
                inputId="overview-facility"
                placeholder="Enter facilities name..."
                [options]="facilityOptions()"
                [value]="facilityValue()"
                (valueChange)="onFacilityChange($event)"
              />
            </div>

            <div>
              <label for="overview-surveyor" class="block text-[12px] font-semibold text-[#111827] mb-1.5">Surveyor</label>
              <app-searchable-select
                inputId="overview-surveyor"
                placeholder="Enter surveyor name..."
                [options]="surveyorOptions()"
                [value]="surveyorValue()"
                (valueChange)="onSurveyorChange($event)"
              />
            </div>

            <div class="pt-12">
              <button
                type="submit"
                class="w-full h-10 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[13px] font-medium transition-colors cursor-pointer"
              >
                Apply Filter
              </button>
            </div>
          </form>
        </div>
      </aside>
    </div>

    <!-- Quick Survey Modal when inspecting a row -->
    @if (selectedSurvey(); as active) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <button
          type="button"
          (click)="selectedSurvey.set(null)"
          class="fixed inset-0 bg-slate-900/35 cursor-default"
          aria-label="Close modal"
        ></button>
        <div class="relative z-10 bg-white rounded-2xl border border-[#EAEDF2] max-w-md w-full p-5 shadow-xl">
          <div class="flex items-center justify-between">
            <h3 class="text-[16px] font-bold text-[#1E2B58]">Survey Summary</h3>
            <button
              type="button"
              (click)="selectedSurvey.set(null)"
              class="w-7 h-7 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-[#64748B] cursor-pointer"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </button>
          </div>
          <div class="mt-4 space-y-2.5 text-[13px]">
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Survey</span>
              <span class="font-semibold text-[#111827]">{{ active.survey }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Surveyor</span>
              <span class="font-medium text-[#111827]">{{ active.surveyor }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Submitted at</span>
              <span class="font-medium text-[#111827] tabular-nums">{{ active.submittedAt }}</span>
            </div>
            <div class="flex justify-between py-1.5 border-b border-[#F1F3F7]">
              <span class="text-[#7E869A]">Related to</span>
              <span class="font-medium text-[#111827]">{{ active.relatedTo }}</span>
            </div>
            <div class="flex justify-between py-1.5">
              <span class="text-[#7E869A]">Score</span>
              <span class="font-bold text-[#0D74FF] tabular-nums">{{ active.score }}</span>
            </div>
          </div>
          <div class="mt-5 flex justify-end gap-2">
            <button
              type="button"
              (click)="selectedSurvey.set(null)"
              class="px-4 py-2 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[12.5px] font-medium cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class OverviewPage implements OnInit {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly tooltipPortal = inject(TooltipPortalService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.tooltipPortal.hide();
    });
  }

  readonly targetTab = signal<'below' | 'meets'>('below');
  readonly hospitalPage = signal<1 | 2>(1);
  readonly sortField = signal<SortField>('submittedAt');
  readonly sortAsc = signal(true);
  readonly selectedSurvey = signal<LatestSurveyRow | null>(null);

  readonly sectorValue = signal('');
  readonly governorateValue = signal('');
  readonly facilityValue = signal('');
  readonly surveyorValue = signal('');
  readonly dateValue = signal('');

  readonly sectorOptions = computed(() => this.store.getSectorOptions(this.dateValue()));
  readonly governorateOptions = computed(() =>
    this.store.getGovernorateOptions(this.dateValue(), this.sectorValue())
  );
  readonly facilityOptions = computed(() =>
    this.store.getFacilityOptions(this.dateValue(), this.sectorValue(), this.governorateValue())
  );
  readonly surveyorOptions = computed(() =>
    this.store.getSurveyorOptions(
      this.dateValue(),
      this.sectorValue(),
      this.governorateValue(),
      this.facilityValue()
    )
  );

  readonly filterForm = new FormGroup({
    date: new FormControl('', { nonNullable: true }),
    sector: new FormControl('', { nonNullable: true }),
    governorate: new FormControl('', { nonNullable: true }),
    facility: new FormControl('', { nonNullable: true }),
    surveyor: new FormControl('', { nonNullable: true }),
  });

  readonly topCriticalAlerts = computed(() => this.store.getSortedCriticalAlerts().slice(0, 3));

  readonly visibleHospitals = computed(() => {
    if (this.targetTab() === 'meets') {
      return this.store.hospitalsMeetsTarget;
    }
    return this.hospitalPage() === 1
      ? this.store.hospitalsBelowTargetPage1
      : this.store.hospitalsBelowTargetPage2;
  });

  readonly sortedLatestSurveys = computed(() => {
    const field = this.sortField();
    const dir = this.sortAsc() ? 1 : -1;
    return [...this.store.latestSurveys].sort((a, b) => a[field].localeCompare(b[field]) * dir);
  });

  ngOnInit(): void {
    this.store.breadcrumbs.set(['Reports', 'Overview']);
    this.store.headerAction.set(null);

    this.store.overviewFilter.set({ ...EMPTY_OVERVIEW_FILTER });
    this.setFormValues(EMPTY_OVERVIEW_FILTER);
  }

  onDateChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: value,
      sector: this.sectorValue(),
      governorate: this.governorateValue(),
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onSectorChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: value,
      governorate: this.governorateValue(),
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onGovernorateChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: this.sectorValue(),
      governorate: value,
      facility: this.facilityValue(),
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onFacilityChange(value: string): void {
    const next = this.store.reconcileCascadeFilter({
      date: this.dateValue(),
      sector: this.sectorValue(),
      governorate: this.governorateValue(),
      facility: value,
      surveyor: this.surveyorValue(),
    });
    this.setFormValues(next);
  }

  onSurveyorChange(value: string): void {
    this.surveyorValue.set(value);
    this.filterForm.controls.surveyor.setValue(value);
  }

  private setFormValues(state: OverviewFilterState): void {
    this.dateValue.set(state.date);
    this.sectorValue.set(state.sector);
    this.governorateValue.set(state.governorate);
    this.facilityValue.set(state.facility);
    this.surveyorValue.set(state.surveyor);
    this.filterForm.setValue({
      date: state.date,
      sector: state.sector,
      governorate: state.governorate,
      facility: state.facility,
      surveyor: state.surveyor,
    });
  }

  fullSurveyor(row: LatestSurveyRow): string {
    return row.surveyor.includes('Hassan') ? 'Hassan Mohamed' : row.surveyor.replace('...', '');
  }

  fullRelatedTo(row: LatestSurveyRow): string {
    if (row.relatedTo.startsWith('Cairo-Al')) {
      return 'Cairo-Al Sayeda Zeinab-Kasr Al-Aini Hospital';
    }
    return `${row.governorate}-${row.sector}-Kasr Al-Aini Hospital`;
  }

  setTargetTab(tab: 'below' | 'meets'): void {
    this.targetTab.set(tab);
    this.hospitalPage.set(1);
  }

  toggleSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortAsc.update((v) => !v);
    } else {
      this.sortField.set(field);
      this.sortAsc.set(true);
    }
  }

  showAlertTooltip(alert: CriticalAlertRecord, event: Event): void {
    const referenceEl = event.currentTarget as HTMLElement | null;
    if (!referenceEl) {
      return;
    }

    this.tooltipPortal.scheduleShowDetails(
      alert,
      referenceEl,
      [
        { label: 'Facilities', value: alert.hospital },
        { label: 'Division', value: alert.division },
        { label: 'Survey', value: alert.surveyName },
        { label: 'Question', value: alert.questionText },
        { label: 'Answer', value: alert.answer },
        { label: 'Surveyor', value: alert.surveyorName },
        { label: 'Date', value: alert.raisedAt },
      ],
      { placement: 'left-start', delayMs: 300 }
    );
  }

  hideAlertTooltip(alert: CriticalAlertRecord): void {
    this.tooltipPortal.hide(alert);
  }

  openAlertDetails(alert: CriticalAlertRecord): void {
    this.tooltipPortal.hide(alert);
    this.router.navigate(['/survey-details', alert.surveyId], {
      queryParams: { alert: alert.id },
    });
  }

  inspectSurvey(row: LatestSurveyRow): void {
    void row;
    this.router.navigateByUrl('/survey-details');
  }

  resetFilters(): void {
    this.setFormValues(EMPTY_OVERVIEW_FILTER);
    this.store.overviewFilter.set({ ...EMPTY_OVERVIEW_FILTER });
  }

  applyFilter(): void {
    const val = this.filterForm.getRawValue();
    this.store.overviewFilter.set({
      sector: val.sector,
      governorate: val.governorate,
      facility: val.facility,
      surveyor: val.surveyor,
      date: val.date,
    });
    this.router.navigateByUrl('/overview/filter-result');
  }
}
