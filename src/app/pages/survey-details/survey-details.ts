import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { combineLatest } from 'rxjs';
import { CriticalAlertRecord, HealthTrackStore } from '../../data/health-track.store';

interface DetailQuestion {
  id: string;
  code: string;
  question: string;
  scoreLabel: string;
  answer: string;
  comment?: string;
  isNa?: boolean;
  actionPlan?: {
    title: string;
    dueDate: string;
    status: string;
  };
}

interface EntityComment {
  scope: 'Domain' | 'Sub-Domain';
  title: string;
  comment: string;
  submittedBy: string;
  initials: string;
  role: string;
  submittedAt: string;
  scoreSummary: string;
  belowTarget: boolean;
}

interface DetailSubDomain {
  id: string;
  title: string;
  questionsCountLabel: string;
  comment: EntityComment;
  questions: DetailQuestion[];
}

interface DetailDomain {
  id: string;
  title: string;
  questionsCountLabel: string;
  comment: EntityComment;
  subDomains: DetailSubDomain[];
}

interface BreakdownSubdomain {
  name: string;
  value: number;
  belowTarget: boolean;
  comment: EntityComment;
}

interface BreakdownDomain {
  name: string;
  value: number;
  belowTarget: boolean;
  comment: EntityComment;
  subdomains: BreakdownSubdomain[];
}

interface SurveySummaryHeader {
  surveyTitle: string;
  status: string;
  governorate: string;
  district: string;
  hospital: string;
  division: string;
  leadSurveyor: string;
  leadInitials: string;
  leadQuestionsCount: number;
  coSurveyors: { name: string; initials: string; questionsCount: number }[];
  submittedAt: string;
  currentScore: string;
  scoreDelta: string;
  highRiskCount: number;
  naAnswersCount: number;
  kpis: {
    totalDomains: number;
    totalSubdomains: number;
    averagePercentage: string;
    preliminaryQuestions: number;
    gradedQuestions: number;
    totalQuestions: number;
  };
  surveyComment: string;
  recommendation: string;
  breakdownItems: BreakdownDomain[];
  domains: DetailDomain[];
}

@Component({
  selector: 'app-survey-details-page',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeCommentModal()',
  },
  template: `
    @if (notFound()) {
      <div class="bg-white rounded-2xl border border-[#EAEDF2] p-8 text-center max-w-lg mx-auto my-8 space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#EF4444] inline-flex items-center justify-center mx-auto">
          <mat-icon class="!text-[26px] !w-[26px] !h-[26px]">error_outline</mat-icon>
        </div>
        <div class="space-y-1">
          <h1 class="text-[18px] font-bold text-[#1E2B58]">Alert not found</h1>
          <p class="text-[13px] text-[#6B7280]">
            The requested critical alert or matching survey question could not be found.
          </p>
        </div>
        <div>
          <button
            type="button"
            (click)="goBackToOverview()"
            class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[13px] font-medium transition-colors cursor-pointer"
          >
            <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">arrow_back</mat-icon>
            <span>Back</span>
          </button>
        </div>
      </div>
    } @else {
      @let survey = activeSurvey();
      <div class="space-y-4">
        <!-- Top Summary Header Card -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <div class="flex flex-col xl:flex-row xl:items-stretch justify-between gap-5">
            <!-- Left Details -->
            <div class="space-y-3 flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2.5">
                <h1 class="text-[19px] font-bold text-[#111827]">{{ survey.surveyTitle }}</h1>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E8F8EE] text-[#10B981] text-[11px] font-semibold">
                  {{ survey.status }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6B7280]">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#0D74FF]">domain</mat-icon>
                <span>{{ survey.governorate }}</span>
                <span class="text-[#94A3B8]">&rsaquo;</span>
                <span>{{ survey.district }}</span>
                <span class="text-[#94A3B8]">&rsaquo;</span>
                <span>{{ survey.hospital }}</span>
                <span class="text-[#94A3B8]">&rsaquo;</span>
                <span>{{ survey.division }}</span>
              </div>

              <div class="flex flex-wrap items-center gap-2 text-[12px] text-[#4B5563]">
                <span>Lead surveyor:</span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-5 h-5 rounded-md bg-[#EFF6FF] text-[#0D74FF] text-[10px] font-bold inline-flex items-center justify-center">
                    {{ survey.leadInitials }}
                  </span>
                  <span class="font-medium text-[#111827]">{{ survey.leadSurveyor }}</span>
                  <span class="text-[#7E869A]">&middot; {{ survey.leadQuestionsCount }} questions</span>
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-2.5 text-[12px] text-[#4B5563]">
                <span>Co-surveyors:</span>
                @for (co of survey.coSurveyors; track co.name) {
                  <span class="inline-flex items-center gap-1.5 bg-[#F8FAFC] border border-[#EAEDF2] rounded-lg px-2 py-0.5">
                    <span class="w-4 h-4 rounded bg-[#EFF6FF] text-[#0D74FF] text-[9.5px] font-bold inline-flex items-center justify-center">
                      {{ co.initials }}
                    </span>
                    <span class="font-medium text-[#111827]">{{ co.name }}</span>
                    <span class="text-[#7E869A]">&middot; {{ co.questionsCount }} questions</span>
                  </span>
                }
              </div>

              <div class="flex items-center gap-1.5 text-[12px] text-[#4B5563]">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#10B981]">calendar_today</mat-icon>
                <span>Submitted: {{ survey.submittedAt }}</span>
              </div>
            </div>

            <!-- Right Score + Risk Stack -->
            <div class="flex flex-wrap sm:flex-nowrap items-stretch gap-2.5 shrink-0">
              <div class="bg-[#0D74FF] text-white rounded-xl px-4 py-3 min-w-[148px] flex flex-col justify-between">
                <div class="text-[11px] text-white/85 font-medium">Current Score</div>
                <div class="text-[26px] font-bold tabular-nums tracking-tight my-1">{{ survey.currentScore }}</div>
                <div class="text-[10.5px] text-white/95 font-medium whitespace-nowrap">
                  {{ survey.scoreDelta }}
                </div>
              </div>

              <div class="flex sm:flex-col justify-between gap-2 min-w-[116px]">
                <div class="flex-1 rounded-xl border border-[#FECACA] bg-white px-3 py-2 flex items-center gap-2.5">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#DC2626] shrink-0">warning_amber</mat-icon>
                  <div>
                    <div class="text-[10.5px] text-[#6B7280] leading-tight">High Risk</div>
                    <div class="text-[14px] font-bold text-[#111827] tabular-nums">{{ survey.highRiskCount }}</div>
                  </div>
                </div>

                <div class="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 flex items-center gap-2.5">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#6B7280] shrink-0">block</mat-icon>
                  <div>
                    <div class="text-[10.5px] text-[#6B7280] leading-tight">N/A Answers</div>
                    <div class="text-[14px] font-bold text-[#111827] tabular-nums">{{ survey.naAnswersCount }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 3x2 KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Domains</span>
              <span class="w-8 h-8 rounded-lg bg-[#F5F3FF] text-[#8B5CF6] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">folder_open</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.totalDomains }}</div>
          </div>

          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Subdomains</span>
              <span class="w-8 h-8 rounded-lg bg-[#FDF2F8] text-[#DB2777] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">account_tree</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.totalSubdomains }}</div>
          </div>

          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Average Percentage</span>
              <span class="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#F97316] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">percent</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.averagePercentage }}</div>
          </div>

          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Preliminary Questions</span>
              <span class="w-8 h-8 rounded-lg bg-[#ECFEFF] text-[#06B6D4] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">format_list_bulleted</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.preliminaryQuestions }}</div>
          </div>

          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Graded Questions</span>
              <span class="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#F59E0B] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">group</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.gradedQuestions }}</div>
          </div>

          <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3.5 flex flex-col justify-between min-h-[92px]">
            <div class="flex items-start justify-between gap-2">
              <span class="text-[12.5px] font-medium text-[#7E869A]">Total Questions</span>
              <span class="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#10B981] inline-flex items-center justify-center shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">fact_check</mat-icon>
              </span>
            </div>
            <div class="text-[22px] font-bold text-[#111827] tabular-nums tracking-tight mt-2">{{ survey.kpis.totalQuestions }}</div>
          </div>
        </div>

        <!-- Domain Breakdown -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
          <div class="flex items-center justify-between gap-2 mb-4">
            <h2 class="text-[14.5px] font-bold text-[#111827]">Domain breakdown</h2>
            <span class="text-[11.5px] font-medium text-[#7E869A]">Target &ge; 70%</span>
          </div>

          <div class="space-y-4">
            @for (item of survey.breakdownItems; track item.name) {
              <div>
                <div class="flex items-center justify-between gap-2 text-[12px] mb-1.5">
                  <button
                    type="button"
                    (click)="toggleBreakdownDomain(item.name)"
                    class="inline-flex items-center gap-1.5 font-semibold text-[#111827] hover:text-[#0D74FF] transition-colors text-left cursor-pointer"
                    [attr.aria-expanded]="isBreakdownExpanded(item.name)"
                  >
                    <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#6B7280] shrink-0">
                      {{ isBreakdownExpanded(item.name) ? 'keyboard_arrow_down' : 'keyboard_arrow_right' }}
                    </mat-icon>
                    <span>{{ item.name }}</span>
                  </button>
                  <div class="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      (click)="openCommentModal(item.comment)"
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E6EE] text-[11px] font-medium text-[#4B5563] hover:text-[#0D74FF] transition-colors cursor-pointer"
                      [attr.aria-label]="'View comment for ' + item.name"
                    >
                      <mat-icon class="!text-[13px] !w-[13px] !h-[13px]">chat_bubble_outline</mat-icon>
                      <span>Comment</span>
                    </button>
                    <span
                      [class]="
                        'font-bold tabular-nums ' +
                        (item.belowTarget ? 'text-[#DC2626]' : 'text-[#16A34A]')
                      "
                    >
                      {{ item.value }}% &middot; {{ item.belowTarget ? 'Below Target' : 'Meets target' }}
                    </span>
                  </div>
                </div>

                <div class="relative h-[6px] bg-[#E5E7EB] rounded-full">
                  <div
                    class="h-full rounded-full transition-all duration-200"
                    [style.width.%]="item.value"
                    [class.bg-[#DC2626]]="item.belowTarget"
                    [class.bg-[#16A34A]]="!item.belowTarget"
                  ></div>
                  <span
                    class="absolute top-1/2 -translate-y-1/2 left-[70%] w-[1.5px] h-3.5 bg-[#94A3B8]"
                    title="Target 70%"
                  ></span>
                </div>

                @if (isBreakdownExpanded(item.name)) {
                  <div class="mt-3 ml-2 pl-4 border-l-2 border-[#EAEDF2] space-y-3">
                    @for (sub of item.subdomains; track sub.name) {
                      <div>
                        <div class="flex items-center justify-between gap-2 text-[11.5px] mb-1.5">
                          <span class="font-semibold text-[#1E2B58]">{{ sub.name }}</span>
                          <div class="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              (click)="openCommentModal(sub.comment)"
                              class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E6EE] text-[10.5px] font-medium text-[#4B5563] hover:text-[#0D74FF] transition-colors cursor-pointer"
                              [attr.aria-label]="'View comment for ' + sub.name"
                            >
                              <mat-icon class="!text-[12px] !w-[12px] !h-[12px]">chat_bubble_outline</mat-icon>
                              <span>Comment</span>
                            </button>
                            <span
                              [class]="
                                'font-bold tabular-nums ' +
                                (sub.belowTarget ? 'text-[#DC2626]' : 'text-[#16A34A]')
                              "
                            >
                              {{ sub.value }}% &middot; {{ sub.belowTarget ? 'Below Target' : 'Meets target' }}
                            </span>
                          </div>
                        </div>
                        <div class="relative h-[6px] bg-[#E5E7EB] rounded-full">
                          <div
                            class="h-full rounded-full transition-all duration-200"
                            [style.width.%]="sub.value"
                            [class.bg-[#DC2626]]="sub.belowTarget"
                            [class.bg-[#16A34A]]="!sub.belowTarget"
                          ></div>
                          <span
                            class="absolute top-1/2 -translate-y-1/2 left-[70%] w-[1.5px] h-3.5 bg-[#94A3B8]"
                            title="Target 70%"
                          ></span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </section>

        <!-- Filter Bar for Questions -->
        <div class="bg-white rounded-2xl border border-[#EAEDF2] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <form [formGroup]="filterForm" class="flex flex-wrap items-center gap-2.5 flex-1">
            <div class="relative w-full sm:w-[210px]">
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

            <div class="relative w-full sm:w-[190px]">
              <select
                formControlName="domain"
                (change)="domainFilter.set(filterForm.controls.domain.value)"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">All Domains</option>
                @for (dom of activeDomains(); track dom.id) {
                  <option [value]="dom.id">{{ dom.title }}</option>
                }
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
              </mat-icon>
            </div>

            <div class="relative w-full sm:w-[135px]">
              <select
                formControlName="naOnly"
                (change)="naFilter.set(filterForm.controls.naOnly.value)"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">N/A Only</option>
                <option value="na">N/A Only</option>
                <option value="graded">Graded Only</option>
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
              </mat-icon>
            </div>

            <div class="relative w-full sm:w-[155px]">
              <select
                formControlName="hasComment"
                (change)="commentFilter.set(filterForm.controls.hasComment.value)"
                class="w-full h-10 rounded-[10px] border border-[#E2E6EE] bg-white pl-3 pr-8 text-[12.5px] text-[#4B5563] appearance-none focus:outline-none focus:border-[#0D74FF]"
              >
                <option value="">Has a Comment</option>
                <option value="yes">With Comment</option>
              </select>
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#94A3B8] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                keyboard_arrow_down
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

        <!-- Survey Questions & Answers Accordion -->
        <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 space-y-3">
          <h2 class="text-[15.5px] font-bold text-[#111827] mb-2">Survey Questions &amp; Answers</h2>

          @for (dom of filteredDomains(); track dom.id) {
            <div class="rounded-xl border border-[#E2E6EE] overflow-hidden">
              <div class="w-full px-4 py-3 bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-between gap-3 transition-colors">
                <button
                  type="button"
                  (click)="toggleDomain(dom.id)"
                  class="flex-1 flex items-center gap-2 text-[13px] font-semibold text-[#111827] text-left cursor-pointer"
                  [attr.aria-expanded]="isDomainExpanded(dom.id)"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#6B7280] shrink-0">
                    {{ isDomainExpanded(dom.id) ? 'keyboard_arrow_down' : 'keyboard_arrow_right' }}
                  </mat-icon>
                  <span>{{ dom.title }}</span>
                </button>

                <div class="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    (click)="openCommentModal(dom.comment)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#E2E6EE] text-[11.5px] font-medium text-[#4B5563] hover:text-[#0D74FF] transition-colors cursor-pointer"
                    [attr.aria-label]="'View comment for ' + dom.title"
                  >
                    <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">chat_bubble_outline</mat-icon>
                    <span>Comment</span>
                  </button>
                  <span class="text-[11.5px] text-[#6B7280]">{{ dom.questionsCountLabel }}</span>
                </div>
              </div>

              @if (isDomainExpanded(dom.id)) {
                <div class="p-3.5 bg-white space-y-3">
                  @for (sub of dom.subDomains; track sub.id) {
                    <div class="rounded-xl bg-[#EFF6FF]/65 border border-[#DBEAFE] p-3.5 space-y-3">
                      <div class="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          (click)="toggleSubDomain(sub.id)"
                          class="flex-1 flex items-center gap-2 text-[12.5px] font-semibold text-[#1E2B58] hover:text-[#0D74FF] text-left transition-colors cursor-pointer"
                          [attr.aria-expanded]="isSubDomainExpanded(sub.id)"
                        >
                          <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#6B7280] shrink-0">
                            {{ isSubDomainExpanded(sub.id) ? 'keyboard_arrow_down' : 'keyboard_arrow_right' }}
                          </mat-icon>
                          <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#0D74FF] shrink-0">account_tree</mat-icon>
                          <span>{{ sub.title }}</span>
                        </button>

                        <div class="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            (click)="openCommentModal(sub.comment)"
                            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#DBEAFE] text-[11.5px] font-medium text-[#1E2B58] hover:text-[#0D74FF] transition-colors cursor-pointer"
                            [attr.aria-label]="'View comment for ' + sub.title"
                          >
                            <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">chat_bubble_outline</mat-icon>
                            <span>Comment</span>
                          </button>
                          <span class="text-[11px] font-medium text-[#6B7280]">{{ sub.questionsCountLabel }}</span>
                        </div>
                      </div>

                      @if (isSubDomainExpanded(sub.id)) {
                        <div class="space-y-3">
                          @for (q of sub.questions; track q.id) {
                            <div
                              [attr.data-question-id]="q.id"
                              [attr.data-alert-highlighted]="isAlertQuestion(q.id) ? 'true' : null"
                              [class]="
                                'rounded-xl p-3.5 space-y-2 transition-colors ' +
                                (isAlertQuestion(q.id)
                                  ? 'border-2 border-[#EF4444] bg-[#FEF2F2]'
                                  : q.actionPlan
                                    ? 'bg-white border-2 border-[#FCD34D]'
                                    : 'bg-white border border-[#E5E7EB]')
                              "
                            >
                              <div class="flex items-start justify-between gap-3 text-[12.5px]">
                                <div class="flex items-baseline gap-2">
                                  <span class="text-[#7E869A] font-medium shrink-0">{{ q.code }}</span>
                                  <span class="font-semibold text-[#111827]">{{ q.question }}</span>
                                </div>
                                <span class="font-semibold text-[#111827] tabular-nums shrink-0">{{ q.scoreLabel }}</span>
                              </div>

                              <div class="flex items-center gap-2 text-[12px] text-[#4B5563]">
                                @if (isAlertQuestion(q.id)) {
                                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px] !text-[#EF4444]">warning_amber</mat-icon>
                                } @else {
                                  <mat-icon class="!text-[16px] !w-[16px] !h-[16px] !text-[#10B981]">check_circle</mat-icon>
                                }
                                <span class="text-[#7E869A]">Answer:</span>
                                <span
                                  [class]="
                                    'font-medium ' +
                                    (isAlertQuestion(q.id) ? 'text-[#991B1B] font-semibold' : 'text-[#111827]')
                                  "
                                >
                                  {{ q.answer }}
                                </span>
                              </div>

                              @if (q.actionPlan; as ap) {
                                <div class="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 space-y-1 text-[11.5px]">
                                  <div class="flex items-center gap-1.5 font-semibold text-[#D97706]">
                                    <mat-icon class="!text-[15px] !w-[15px] !h-[15px]">alt_route</mat-icon>
                                    <span>Action Plan Required</span>
                                  </div>
                                  <div class="text-[#374151] font-medium">{{ ap.title }}</div>
                                  <div class="flex items-center gap-3 text-[#6B7280]">
                                    <span>Due: {{ ap.dueDate }}</span>
                                    <span class="text-[#D97706] font-semibold">{{ ap.status }}</span>
                                  </div>
                                </div>
                              }

                              @if (q.comment) {
                                <div class="flex items-center gap-2 text-[12px] text-[#4B5563]">
                                  <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-[#94A3B8]">chat_bubble_outline</mat-icon>
                                  <span class="text-[#7E869A]">Comment:</span>
                                  <span class="text-[#4B5563]">{{ q.comment }}</span>
                                </div>
                              }
                            </div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          }
        </section>

        <!-- Bottom Survey Comment & Recommendation Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg bg-[#E8F8EE] text-[#10B981] inline-flex items-center justify-center shrink-0">
                  <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">chat</mat-icon>
                </span>
                <h2 class="text-[15px] font-bold text-[#111827]">Survey Comment</h2>
              </div>
              <span class="text-[11.5px] text-[#7E869A]">{{ survey.leadSurveyor }} &middot; {{ survey.submittedAt }}</span>
            </div>
            <p class="text-[13px] text-[#374151] leading-relaxed">
              {{ survey.surveyComment }}
            </p>
          </section>

          <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0D74FF] inline-flex items-center justify-center shrink-0">
                  <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">description</mat-icon>
                </span>
                <h2 class="text-[15px] font-bold text-[#111827]">Recommendation</h2>
              </div>
              <span class="text-[11.5px] text-[#7E869A]">{{ survey.leadSurveyor }} &middot; {{ survey.submittedAt }}</span>
            </div>
            <p class="text-[13px] text-[#374151] leading-relaxed">
              {{ survey.recommendation }}
            </p>
          </section>
        </div>

        <!-- Domain / Sub-Domain Comment Popup -->
        @if (activeComment(); as modal) {
          <div class="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="comment-modal-title">
            <button
              type="button"
              (click)="closeCommentModal()"
              class="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px] cursor-default"
              aria-label="Close comment popup"
            ></button>

            <div class="relative z-10 bg-white rounded-2xl border border-[#EAEDF2] max-w-md w-full p-5 shadow-xl space-y-4">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-9 h-9 rounded-xl bg-[#E8F8EE] text-[#10B981] inline-flex items-center justify-center shrink-0">
                    <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chat</mat-icon>
                  </span>
                  <div class="min-w-0">
                    <h3 id="comment-modal-title" class="text-[15px] font-bold text-[#1E2B58]">
                      {{ modal.scope }} Comment
                    </h3>
                    <p class="text-[12px] text-[#6B7280] truncate">{{ modal.title }}</p>
                  </div>
                </div>

                <button
                  type="button"
                  (click)="closeCommentModal()"
                  class="w-7 h-7 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-[#64748B] shrink-0 cursor-pointer"
                  aria-label="Close popup"
                >
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
                </button>
              </div>

              <!-- Single Comment Body -->
              <div class="rounded-xl bg-[#F8FAFC] border border-[#EAEDF2] p-3.5">
                <p class="text-[13px] text-[#1F2937] leading-relaxed">{{ modal.comment }}</p>
              </div>

              <!-- Submitter & Date Details -->
              <div class="rounded-xl border border-[#EAEDF2] bg-white px-3.5 py-3 space-y-2.5 text-[12px]">
                <div class="flex items-center justify-between gap-3">
                  <span class="text-[#7E869A]">Submitted by</span>
                  <span class="inline-flex items-center gap-1.5 font-medium text-[#111827]">
                    <span class="w-5 h-5 rounded-md bg-[#EFF6FF] text-[#0D74FF] text-[10px] font-bold inline-flex items-center justify-center">
                      {{ modal.initials }}
                    </span>
                    <span>{{ modal.submittedBy }}</span>
                    <span class="text-[#7E869A] font-normal">&middot; {{ modal.role }}</span>
                  </span>
                </div>

                <div class="flex items-center justify-between gap-3 pt-2 border-t border-[#F1F3F7]">
                  <span class="text-[#7E869A]">Date</span>
                  <span class="inline-flex items-center gap-1.5 font-medium text-[#111827] tabular-nums">
                    <mat-icon class="!text-[14px] !w-[14px] !h-[14px] text-[#10B981]">calendar_today</mat-icon>
                    <span>{{ modal.submittedAt }}</span>
                  </span>
                </div>

                <div class="flex items-center justify-between gap-3 pt-2 border-t border-[#F1F3F7]">
                  <span class="text-[#7E869A]">Performance</span>
                  <span
                    [class]="
                      'font-bold tabular-nums ' +
                      (modal.belowTarget ? 'text-[#DC2626]' : 'text-[#16A34A]')
                    "
                  >
                    {{ modal.scoreSummary }}
                  </span>
                </div>
              </div>

              <div class="flex justify-end">
                <button
                  type="button"
                  (click)="closeCommentModal()"
                  class="px-4 py-2 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class SurveyDetailsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchTerm = signal('');
  readonly domainFilter = signal('');
  readonly naFilter = signal('');
  readonly commentFilter = signal('');
  readonly expandedDomainIds = signal<string[]>(['d1']);
  readonly expandedSubDomainIds = signal<string[]>(['sd-hand-hygiene']);
  readonly expandedBreakdownDomains = signal<string[]>([]);
  readonly activeComment = signal<EntityComment | null>(null);
  readonly activeAlert = signal<CriticalAlertRecord | null>(null);
  readonly activeSurvey = signal<SurveySummaryHeader>(this.createDefaultSurvey());
  readonly notFound = signal(false);

  readonly activeDomains = computed(() => this.activeSurvey().domains);

  readonly filterForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    domain: new FormControl('', { nonNullable: true }),
    naOnly: new FormControl('', { nonNullable: true }),
    hasComment: new FormControl('', { nonNullable: true }),
  });

  readonly filteredDomains = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const domId = this.domainFilter();
    const na = this.naFilter();
    const comm = this.commentFilter();

    return this.activeDomains()
      .filter((d) => !domId || d.id === domId)
      .map((d) => ({
        ...d,
        subDomains: d.subDomains
          .map((sub) => ({
            ...sub,
            questions: sub.questions.filter((q) => {
              const mQ =
                !query ||
                q.question.toLowerCase().includes(query) ||
                q.answer.toLowerCase().includes(query);
              const mNa = !na || (na === 'na' ? !!q.isNa : !q.isNa);
              const mC = !comm || !!q.comment;
              return mQ && mNa && mC;
            }),
          }))
          .filter((sub) => sub.questions.length > 0),
      }))
      .filter((d) => d.subDomains.length > 0);
  });

  ngOnInit(): void {
    this.store.headerAction.set(null);

    combineLatest([this.route.paramMap, this.route.queryParamMap])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, queryParams]) => {
        const surveyId = params.get('surveyId');
        const alertId = queryParams.get('alert');
        this.applyRouteContext(surveyId, alertId);
      });
  }

  private applyRouteContext(surveyId: string | null, alertId: string | null): void {
    this.resetFilters();

    if (!surveyId && !alertId) {
      this.store.breadcrumbs.set(['Reports', 'Overview', 'Survey Details']);
      this.notFound.set(false);
      this.activeAlert.set(null);
      this.activeSurvey.set(this.createDefaultSurvey());
      this.expandedDomainIds.set(['d1']);
      this.expandedSubDomainIds.set(['sd-hand-hygiene']);
      this.expandedBreakdownDomains.set([]);
      return;
    }

    this.store.breadcrumbs.set(['Reports', 'Overview', 'Survey details']);

    if (alertId) {
      const alert = this.store.getCriticalAlertById(alertId);
      if (!alert || (surveyId && alert.surveyId !== surveyId)) {
        this.notFound.set(true);
        this.activeAlert.set(null);
        return;
      }

      const survey = this.createSurveyForAlert(alert);
      const location = this.findQuestionLocation(survey.domains, alert.questionId);
      if (!location) {
        this.notFound.set(true);
        this.activeAlert.set(null);
        return;
      }

      this.notFound.set(false);
      this.activeAlert.set(alert);
      this.activeSurvey.set(survey);
      this.expandedDomainIds.set([location.domainId]);
      this.expandedSubDomainIds.set([location.subDomainId]);
      this.expandedBreakdownDomains.set([]);
      this.scrollToQuestion(alert.questionId);
      return;
    }

    if (surveyId) {
      const matchingAlert = this.store.getCriticalAlertBySurveyId(surveyId);
      if (!matchingAlert) {
        this.notFound.set(true);
        this.activeAlert.set(null);
        return;
      }

      const survey = this.createSurveyForAlert(matchingAlert);
      this.notFound.set(false);
      this.activeAlert.set(null);
      this.activeSurvey.set(survey);
      this.expandedDomainIds.set([survey.domains[0]?.id ?? 'd1']);
      this.expandedSubDomainIds.set([survey.domains[0]?.subDomains[0]?.id ?? '']);
      this.expandedBreakdownDomains.set([]);
    }
  }

  private findQuestionLocation(
    domains: DetailDomain[],
    questionId: string
  ): { domainId: string; subDomainId: string } | null {
    for (const dom of domains) {
      for (const sub of dom.subDomains) {
        if (sub.questions.some((q) => q.id === questionId)) {
          return { domainId: dom.id, subDomainId: sub.id };
        }
      }
    }
    return null;
  }

  private scrollToQuestion(questionId: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    setTimeout(() => {
      const el = document.querySelector(`[data-question-id="${questionId}"]`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  }

  isAlertQuestion(questionId: string): boolean {
    const alert = this.activeAlert();
    return !!alert && alert.questionId === questionId;
  }

  goBackToOverview(): void {
    this.router.navigateByUrl('/overview');
  }

  isBreakdownExpanded(name: string): boolean {
    return this.expandedBreakdownDomains().includes(name);
  }

  toggleBreakdownDomain(name: string): void {
    this.expandedBreakdownDomains.update((list) =>
      list.includes(name) ? list.filter((x) => x !== name) : [...list, name]
    );
  }

  isDomainExpanded(id: string): boolean {
    return this.expandedDomainIds().includes(id);
  }

  toggleDomain(id: string): void {
    this.expandedDomainIds.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    );
  }

  isSubDomainExpanded(id: string): boolean {
    return this.expandedSubDomainIds().includes(id);
  }

  toggleSubDomain(id: string): void {
    this.expandedSubDomainIds.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    );
  }

  openCommentModal(comment: EntityComment): void {
    this.activeComment.set(comment);
  }

  closeCommentModal(): void {
    if (this.activeComment()) {
      this.activeComment.set(null);
    }
  }

  resetFilters(): void {
    this.filterForm.reset({ search: '', domain: '', naOnly: '', hasComment: '' });
    this.searchTerm.set('');
    this.domainFilter.set('');
    this.naFilter.set('');
    this.commentFilter.set('');
  }

  private initialsOf(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      return 'SU';
    }
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  private districtForHospital(hospital: string): { governorate: string; district: string } {
    if (hospital.includes('Bilbeis')) {
      return { governorate: 'Sharqia Governorate', district: 'Bilbeis' };
    }
    if (hospital.includes('Zagazig')) {
      return { governorate: 'Sharqia Governorate', district: 'Zagazig' };
    }
    if (hospital.includes('Salhia')) {
      return { governorate: 'Sharqia Governorate', district: 'New Salhia' };
    }
    if (hospital.includes('Al-Ashir')) {
      return { governorate: 'Sharqia Governorate', district: '10th of Ramadan' };
    }
    if (hospital.includes('Fakous')) {
      return { governorate: 'Sharqia Governorate', district: 'Fakous' };
    }
    return { governorate: 'Cairo Governorate', district: 'El Sayeda Zeinab' };
  }

  private createSurveyForAlert(alert: CriticalAlertRecord): SurveySummaryHeader {
    const loc = this.districtForHospital(alert.hospital);
    const initials = this.initialsOf(alert.surveyorName);
    const isZeroStock = alert.ruleName === 'Zero stock of safety supplies';
    const isCrossTransmission = alert.ruleName === 'Same-organism cross-transmission';

    const domains: DetailDomain[] = isZeroStock
      ? [
          {
            id: 'd1',
            title: 'Domain 1: Clinical Readiness & Hygiene',
            questionsCountLabel: '2 Questions',
            comment: {
              scope: 'Domain',
              title: 'Domain 1: Clinical Readiness & Hygiene',
              comment:
                'General clinical triage protocols are documented, though supply chain replenishment checks require immediate escalation.',
              submittedBy: alert.surveyorName,
              initials,
              role: 'Lead surveyor',
              submittedAt: `${alert.raisedAt} · 10:15 AM`,
              scoreSummary: '74.0% · Meets target',
              belowTarget: false,
            },
            subDomains: [
              {
                id: 'sd-hand-hygiene',
                title: 'Sub-Domain: Point-of-Care Hygiene',
                questionsCountLabel: '2 Questions',
                comment: {
                  scope: 'Sub-Domain',
                  title: 'Sub-Domain: Point-of-Care Hygiene',
                  comment: 'Alcohol-based hand rub dispensers verified in primary triage bays.',
                  submittedBy: alert.surveyorName,
                  initials,
                  role: 'Lead surveyor',
                  submittedAt: `${alert.raisedAt} · 10:22 AM`,
                  scoreSummary: '76.5% · Meets target',
                  belowTarget: false,
                },
                questions: [
                  {
                    id: `${alert.surveyId}-q1`,
                    code: 'Q1',
                    question: 'Are hand hygiene stations clearly marked at patient entry points?',
                    scoreLabel: 'Score: 9/10',
                    answer: 'Yes, fully compliant',
                    comment: 'Signage and dispensers verified during morning inspection',
                  },
                  {
                    id: `${alert.surveyId}-q2`,
                    code: 'Q2',
                    question: 'Are staff shift checklists updated after each handover?',
                    scoreLabel: 'Score: 7/10',
                    answer: 'Partially compliant',
                  },
                ],
              },
            ],
          },
          {
            id: 'd2',
            title: 'Domain 2: Safety Supplies & Equipment',
            questionsCountLabel: '2 Questions',
            comment: {
              scope: 'Domain',
              title: 'Domain 2: Safety Supplies & Equipment',
              comment:
                'Critical alert triggered: essential protective safety supplies recorded zero on-hand inventory during audit.',
              submittedBy: alert.surveyorName,
              initials,
              role: 'Lead surveyor',
              submittedAt: `${alert.raisedAt} · 11:05 AM`,
              scoreSummary: '48.5% · Below Target',
              belowTarget: true,
            },
            subDomains: [
              {
                id: 'sd-safety-supplies',
                title: 'Sub-Domain: Safety Supplies Stock',
                questionsCountLabel: '2 Questions',
                comment: {
                  scope: 'Sub-Domain',
                  title: 'Sub-Domain: Safety Supplies Stock',
                  comment: `${alert.hospital} (${alert.division}) reported zero stock on critical safety items.`,
                  submittedBy: alert.surveyorName,
                  initials,
                  role: 'Lead surveyor',
                  submittedAt: `${alert.raisedAt} · 11:12 AM`,
                  scoreSummary: '42.0% · Below Target',
                  belowTarget: true,
                },
                questions: [
                  {
                    id: `${alert.surveyId}-q3`,
                    code: 'Q3',
                    question: 'Are emergency crash carts sealed and inspected within the last 24 hours?',
                    scoreLabel: 'Score: 8/10',
                    answer: 'Yes, fully compliant',
                  },
                  {
                    id: alert.questionId,
                    code: 'Q4',
                    question: alert.questionText,
                    scoreLabel: 'Score: 0/10',
                    answer: alert.answer,
                    comment: `Critical alert (${alert.ruleName}) raised at ${alert.hospital} · ${alert.division}`,
                    actionPlan: {
                      title: 'Emergency restock of safety supplies & daily par-level audit',
                      dueDate: 'Jan 30, 2024',
                      status: 'In Progress',
                    },
                  },
                ],
              },
            ],
          },
        ]
      : isCrossTransmission
        ? [
            {
              id: 'd1',
              title: 'Domain 1: Infection Prevention & Control',
              questionsCountLabel: '2 Questions',
              comment: {
                scope: 'Domain',
                title: 'Domain 1: Infection Prevention & Control',
                comment:
                  'Cross-transmission surveillance flagged linked cases requiring immediate cohorting and environmental culturing.',
                submittedBy: alert.surveyorName,
                initials,
                role: 'Lead surveyor',
                submittedAt: `${alert.raisedAt} · 11:30 AM`,
                scoreSummary: '56.0% · Below Target',
                belowTarget: true,
              },
              subDomains: [
                {
                  id: 'sd-surveillance',
                  title: 'Sub-Domain: Cross-Transmission Surveillance',
                  questionsCountLabel: '2 Questions',
                  comment: {
                    scope: 'Sub-Domain',
                    title: 'Sub-Domain: Cross-Transmission Surveillance',
                    comment: `Linked organism cluster identified inside ${alert.division}.`,
                    submittedBy: alert.surveyorName,
                    initials,
                    role: 'Lead surveyor',
                    submittedAt: `${alert.raisedAt} · 11:40 AM`,
                    scoreSummary: '49.0% · Below Target',
                    belowTarget: true,
                  },
                  questions: [
                    {
                      id: alert.questionId,
                      code: 'Q1',
                      question: alert.questionText,
                      scoreLabel: 'Score: 0/10',
                      answer: alert.answer,
                      comment: `Critical alert (${alert.ruleName}) raised at ${alert.hospital} · ${alert.division}`,
                      actionPlan: {
                        title: 'Initiate contact tracing & deep terminal decontamination',
                        dueDate: 'Jan 26, 2024',
                        status: 'In Progress',
                      },
                    },
                    {
                      id: `${alert.surveyId}-q2`,
                      code: 'Q2',
                      question: 'Are antibiogram reports reviewed weekly by the IPC committee?',
                      scoreLabel: 'Score: 8/10',
                      answer: 'Yes, weekly logs present',
                    },
                  ],
                },
              ],
            },
            {
              id: 'd2',
              title: 'Domain 2: Environmental & Sterilization Controls',
              questionsCountLabel: '1 Question',
              comment: {
                scope: 'Domain',
                title: 'Domain 2: Environmental & Sterilization Controls',
                comment: 'CSSD sterilization indicators passed routine validation.',
                submittedBy: alert.surveyorName,
                initials,
                role: 'Lead surveyor',
                submittedAt: `${alert.raisedAt} · 12:15 PM`,
                scoreSummary: '78.0% · Meets target',
                belowTarget: false,
              },
              subDomains: [
                {
                  id: 'sd-sterilization',
                  title: 'Sub-Domain: Sterilization Logs',
                  questionsCountLabel: '1 Question',
                  comment: {
                    scope: 'Sub-Domain',
                    title: 'Sub-Domain: Sterilization Logs',
                    comment: 'Autoclave biological spore tests verified negative.',
                    submittedBy: alert.surveyorName,
                    initials,
                    role: 'Lead surveyor',
                    submittedAt: `${alert.raisedAt} · 12:20 PM`,
                    scoreSummary: '78.0% · Meets target',
                    belowTarget: false,
                  },
                  questions: [
                    {
                      id: `${alert.surveyId}-q3`,
                      code: 'Q3',
                      question: 'Are autoclave cycle indicators archived for every surgical tray?',
                      scoreLabel: 'Score: 9/10',
                      answer: 'Yes, fully compliant',
                    },
                  ],
                },
              ],
            },
          ]
        : [
            {
              id: 'd1',
              title: 'Domain 1: Emergency Triage & Isolation',
              questionsCountLabel: '2 Questions',
              comment: {
                scope: 'Domain',
                title: 'Domain 1: Emergency Triage & Isolation',
                comment:
                  'Respiratory ward lacks a dedicated droplet/airborne isolation room with negative pressure or anteroom signage.',
                submittedBy: alert.surveyorName,
                initials,
                role: 'Lead surveyor',
                submittedAt: `${alert.raisedAt} · 09:50 AM`,
                scoreSummary: '52.0% · Below Target',
                belowTarget: true,
              },
              subDomains: [
                {
                  id: 'sd-isolation',
                  title: 'Sub-Domain: Droplet & Airborne Isolation',
                  questionsCountLabel: '2 Questions',
                  comment: {
                    scope: 'Sub-Domain',
                    title: 'Sub-Domain: Droplet & Airborne Isolation',
                    comment: `Dedicated isolation space unavailable in ${alert.division}.`,
                    submittedBy: alert.surveyorName,
                    initials,
                    role: 'Lead surveyor',
                    submittedAt: `${alert.raisedAt} · 10:05 AM`,
                    scoreSummary: '45.0% · Below Target',
                    belowTarget: true,
                  },
                  questions: [
                    {
                      id: alert.questionId,
                      code: 'Q1',
                      question: alert.questionText,
                      scoreLabel: 'Score: 0/10',
                      answer: alert.answer,
                      comment: `Critical alert (${alert.ruleName}) raised at ${alert.hospital} · ${alert.division}`,
                      actionPlan: {
                        title: 'Designate & equip segregated droplet/airborne isolation room',
                        dueDate: 'Jan 25, 2024',
                        status: 'In Progress',
                      },
                    },
                    {
                      id: `${alert.surveyId}-q2`,
                      code: 'Q2',
                      question: 'Are respiratory triage screening checklists posted at intake desks?',
                      scoreLabel: 'Score: 7/10',
                      answer: 'Partially compliant',
                    },
                  ],
                },
              ],
            },
            {
              id: 'd2',
              title: 'Domain 2: Emergency Bay Readiness',
              questionsCountLabel: '1 Question',
              comment: {
                scope: 'Domain',
                title: 'Domain 2: Emergency Bay Readiness',
                comment: 'Oxygen manifolds and pulse oximeters operational across triage stations.',
                submittedBy: alert.surveyorName,
                initials,
                role: 'Lead surveyor',
                submittedAt: `${alert.raisedAt} · 10:40 AM`,
                scoreSummary: '80.0% · Meets target',
                belowTarget: false,
              },
              subDomains: [
                {
                  id: 'sd-bay-readiness',
                  title: 'Sub-Domain: Oxygen & Monitoring Equipment',
                  questionsCountLabel: '1 Question',
                  comment: {
                    scope: 'Sub-Domain',
                    title: 'Sub-Domain: Oxygen & Monitoring Equipment',
                    comment: 'Central oxygen pressure gauges verified within safe limits.',
                    submittedBy: alert.surveyorName,
                    initials,
                    role: 'Lead surveyor',
                    submittedAt: `${alert.raisedAt} · 10:45 AM`,
                    scoreSummary: '80.0% · Meets target',
                    belowTarget: false,
                  },
                  questions: [
                    {
                      id: `${alert.surveyId}-q3`,
                      code: 'Q3',
                      question: 'Are backup oxygen cylinders pressurized and inspected daily?',
                      scoreLabel: 'Score: 9/10',
                      answer: 'Yes, fully compliant',
                    },
                  ],
                },
              ],
            },
          ];

    return {
      surveyTitle: `${alert.surveyName} Survey`,
      status: 'Done',
      governorate: loc.governorate,
      district: loc.district,
      hospital: alert.hospital,
      division: alert.division,
      leadSurveyor: alert.surveyorName,
      leadInitials: initials,
      leadQuestionsCount: 28,
      coSurveyors: [
        { name: 'Fatima Salem', initials: 'FS', questionsCount: 10 },
        { name: 'Omar Hassan', initials: 'OH', questionsCount: 12 },
      ],
      submittedAt: alert.raisedAt,
      currentScore: '64.2%',
      scoreDelta: '\u25bc -3.4 vs. last',
      highRiskCount: 6,
      naAnswersCount: 2,
      kpis: {
        totalDomains: domains.length,
        totalSubdomains: domains.reduce((sum, dom) => sum + dom.subDomains.length, 0),
        averagePercentage: '64.2%',
        preliminaryQuestions: 8,
        gradedQuestions: 42,
        totalQuestions: 50,
      },
      surveyComment: `Audit completed at ${alert.hospital} (${alert.division}) by ${alert.surveyorName}. Critical alert "${alert.ruleName}" was triggered on "${alert.questionText}" with response "${alert.answer}".`,
      recommendation: `Prioritize immediate corrective remediation for "${alert.ruleName}" at ${alert.hospital} (${alert.division}) and verify closure before the next scheduled inspection cycle.`,
      breakdownItems: domains.map((dom, idx) => ({
        name: dom.title.replace(/^Domain \d+:\s*/, ''),
        value: idx === (isZeroStock ? 1 : 0) ? 48.5 : 78.0,
        belowTarget: idx === (isZeroStock ? 1 : 0),
        comment: dom.comment,
        subdomains: dom.subDomains.map((sub) => ({
          name: sub.title.replace(/^Sub-Domain:\s*/, ''),
          value: idx === (isZeroStock ? 1 : 0) ? 45.0 : 78.0,
          belowTarget: idx === (isZeroStock ? 1 : 0),
          comment: sub.comment,
        })),
      })),
      domains,
    };
  }

  private createDefaultSurvey(): SurveySummaryHeader {
    const breakdownItems: BreakdownDomain[] = [
      {
        name: 'Infection Prevention & Control',
        value: 62.8,
        belowTarget: true,
        comment: {
          scope: 'Domain',
          title: 'Domain 1: Infection Prevention & Control',
          comment:
            'Hand hygiene dispensers were stocked across ICU and emergency bays, but shift-level compliance logs remain inconsistent during night rotations and isolation signage needs standardization.',
          submittedBy: 'Ahmed Mohamed',
          initials: 'AM',
          role: 'Lead surveyor',
          submittedAt: 'Dec 15, 2024 · 10:42 AM',
          scoreSummary: '62.8% · Below Target',
          belowTarget: true,
        },
        subdomains: [
          {
            name: 'Hand Hygiene Compliance',
            value: 58.4,
            belowTarget: true,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: Hand Hygiene Compliance',
              comment:
                'Morning rounds demonstrated strong adherence, while evening shift documentation lacked supervisor sign-off across 3 inpatient wards.',
              submittedBy: 'Fatima Salem',
              initials: 'FS',
              role: 'Co-surveyor',
              submittedAt: 'Dec 15, 2024 · 11:15 AM',
              scoreSummary: '58.4% · Below Target',
              belowTarget: true,
            },
          },
          {
            name: 'PPE & Isolation Protocols',
            value: 61.2,
            belowTarget: true,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: PPE & Isolation Protocols',
              comment:
                'PPE carts are properly stocked outside isolation rooms, though anteroom gown disposal bins require clearer biohazard labeling.',
              submittedBy: 'Omar Hassan',
              initials: 'OH',
              role: 'Co-surveyor',
              submittedAt: 'Dec 15, 2024 · 11:48 AM',
              scoreSummary: '61.2% · Below Target',
              belowTarget: true,
            },
          },
          {
            name: 'Environmental Cleaning',
            value: 72.5,
            belowTarget: false,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: Environmental Cleaning',
              comment:
                'Terminal disinfection checklists are signed after every discharge and dilution logs meet target requirements.',
              submittedBy: 'Ahmed Mohamed',
              initials: 'AM',
              role: 'Lead surveyor',
              submittedAt: 'Dec 15, 2024 · 12:20 PM',
              scoreSummary: '72.5% · Meets target',
              belowTarget: false,
            },
          },
        ],
      },
      {
        name: 'Medication Safety',
        value: 79,
        belowTarget: false,
        comment: {
          scope: 'Domain',
          title: 'Domain 2: Medication Safety',
          comment:
            'High-alert medications are locked and double-checked cleanly across central and emergency pharmacies; admission reconciliation checklists should be rolled out to surgical triage.',
          submittedBy: 'Fatima Salem',
          initials: 'FS',
          role: 'Co-surveyor',
          submittedAt: 'Dec 15, 2024 · 01:05 PM',
          scoreSummary: '79% · Meets target',
          belowTarget: false,
        },
        subdomains: [
          {
            name: 'Medication Reconciliation',
            value: 82,
            belowTarget: false,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: Medication Reconciliation',
              comment:
                'Pharmacist verification within 24 hours of admission is consistently recorded in electronic charts.',
              submittedBy: 'Fatima Salem',
              initials: 'FS',
              role: 'Co-surveyor',
              submittedAt: 'Dec 15, 2024 · 01:18 PM',
              scoreSummary: '82% · Meets target',
              belowTarget: false,
            },
          },
          {
            name: 'High-Alert Medication Storage',
            value: 76,
            belowTarget: false,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: High-Alert Medication Storage',
              comment:
                'Look-alike/sound-alike shelving labels are clearly color-coded and separated in the emergency dispensary.',
              submittedBy: 'Omar Hassan',
              initials: 'OH',
              role: 'Co-surveyor',
              submittedAt: 'Dec 15, 2024 · 01:40 PM',
              scoreSummary: '76% · Meets target',
              belowTarget: false,
            },
          },
        ],
      },
      {
        name: 'Antimicrobial Stewardship',
        value: 83,
        belowTarget: false,
        comment: {
          scope: 'Domain',
          title: 'Domain 3: Antimicrobial Stewardship',
          comment:
            'Restricted antibiotic pre-authorization is actively enforced by infectious disease rounds with timely 72-hour de-escalation reviews.',
          submittedBy: 'Omar Hassan',
          initials: 'OH',
          role: 'Co-surveyor',
          submittedAt: 'Dec 15, 2024 · 02:10 PM',
          scoreSummary: '83% · Meets target',
          belowTarget: false,
        },
        subdomains: [
          {
            name: 'Prescription Audit & Review',
            value: 86.4,
            belowTarget: false,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: Prescription Audit & Review',
              comment:
                'Weekly stewardship audit reports show strong guideline compliance for surgical prophylaxis.',
              submittedBy: 'Omar Hassan',
              initials: 'OH',
              role: 'Co-surveyor',
              submittedAt: 'Dec 15, 2024 · 02:22 PM',
              scoreSummary: '86.4% · Meets target',
              belowTarget: false,
            },
          },
          {
            name: 'Culture-Guided Therapy',
            value: 79.6,
            belowTarget: false,
            comment: {
              scope: 'Sub-Domain',
              title: 'Sub-Domain: Culture-Guided Therapy',
              comment:
                'Blood culture turnaround times and sensitivity-driven regimen adjustments are well documented.',
              submittedBy: 'Ahmed Mohamed',
              initials: 'AM',
              role: 'Lead surveyor',
              submittedAt: 'Dec 15, 2024 · 02:35 PM',
              scoreSummary: '79.6% · Meets target',
              belowTarget: false,
            },
          },
        ],
      },
    ];

    const domains: DetailDomain[] = [
      {
        id: 'd1',
        title: 'Domain 1: Infection Prevention & Control',
        questionsCountLabel: '22 Questions',
        comment: breakdownItems[0].comment,
        subDomains: [
          {
            id: 'sd-hand-hygiene',
            title: 'Sub-Domain: Hand Hygiene Compliance',
            questionsCountLabel: '3 Questions',
            comment: breakdownItems[0].subdomains[0].comment,
            questions: [
              {
                id: 'def-q1',
                code: 'Q1',
                question: 'Are hand hygiene facilities available at all points of care?',
                scoreLabel: 'Score: 10/10',
                answer: 'Yes, fully compliant',
                comment: 'All stations equipped with sanitizers and sinks',
              },
              {
                id: 'def-q2',
                code: 'Q2',
                question: 'Is hand hygiene compliance monitored and documented?',
                scoreLabel: 'Score: 6/10',
                answer: 'Partially compliant',
                actionPlan: {
                  title: 'Implement weekly monitoring system',
                  dueDate: 'Jan 15, 2025',
                  status: 'In Progress',
                },
                comment: 'Documentation inconsistent across shifts',
              },
              {
                id: 'def-q3',
                code: 'Q3',
                question: 'Are staff trained on WHO hand hygiene protocols?',
                scoreLabel: 'N/A',
                answer: 'Not applicable - External audit pending',
                isNa: true,
              },
            ],
          },
        ],
      },
      {
        id: 'd2',
        title: 'Domain 2: Medication Safety',
        questionsCountLabel: '22 Questions',
        comment: breakdownItems[1].comment,
        subDomains: [
          {
            id: 'sd-med-reconciliation',
            title: 'Sub-Domain: Medication Reconciliation',
            questionsCountLabel: '1 Question',
            comment: breakdownItems[1].subdomains[0].comment,
            questions: [
              {
                id: 'def-q4',
                code: 'Q4',
                question: 'Are high-alert medications stored with double-check labels?',
                scoreLabel: 'Score: 9/10',
                answer: 'Yes, fully compliant',
                comment: 'Verified across emergency and inpatient pharmacies',
              },
            ],
          },
        ],
      },
    ];

    return {
      surveyTitle: 'Patient Satisfaction Survey',
      status: 'Done',
      governorate: 'Cairo Governorate',
      district: 'El Sayeda Zeinab',
      hospital: 'Kasr Al-Aini Hospital',
      division: 'Emergency Division',
      leadSurveyor: 'Ahmed Mohamed',
      leadInitials: 'AM',
      leadQuestionsCount: 40,
      coSurveyors: [
        { name: 'Fatima Salem', initials: 'FS', questionsCount: 8 },
        { name: 'Omar Hassan', initials: 'OH', questionsCount: 18 },
      ],
      submittedAt: 'Dec 15, 2024',
      currentScore: '74.9%',
      scoreDelta: '\u25b2 +2.1 vs. last',
      highRiskCount: 12,
      naAnswersCount: 8,
      kpis: {
        totalDomains: 12,
        totalSubdomains: 23,
        averagePercentage: '69.9%',
        preliminaryQuestions: 34,
        gradedQuestions: 1200,
        totalQuestions: 1234,
      },
      surveyComment:
        'Incomplete medication histories at admission can leave care teams unaware of recent prescription changes, creating a risk of missed doses or duplicate therapies. Use a shared admission checklist to confirm medicines, doses, and allergies with each patient. Ask a pharmacist to review discrepancies before orders are finalized.',
      recommendation:
        "Unclear medication instructions at discharge can leave patients unsure which treatments to continue, increasing the risk of missed doses or accidental overuse at home. Provide a clear medication list that highlights every change. Use teach-back to confirm understanding, and share the updated plan with the patient's primary care team.",
      breakdownItems,
      domains,
    };
  }
}
