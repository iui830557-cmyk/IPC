import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { HealthTrackStore } from '../../data/health-track.store';

@Component({
  selector: 'app-action-plan-details-page',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let plan = activePlan();
    <div class="space-y-4">
      <!-- Top Header Summary Card -->
      <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3">
            <h1 class="text-[20px] font-bold text-[#111827] tracking-tight">Action Plan Details</h1>
            <span
              [class]="
                'inline-flex items-center px-3 py-1 rounded-full text-[11.5px] font-medium ' +
                (plan.status === 'Completed'
                  ? 'bg-[#E8F8EE] text-[#10B981]'
                  : 'bg-[#FEF6E6] text-[#F59E0B]')
              "
            >
              {{ plan.status }}
            </span>
          </div>

          <button
            type="button"
            (click)="toggleComplete(plan.id)"
            [class]="
              'inline-flex items-center gap-2 h-10 px-4 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ' +
              (plan.status === 'Completed'
                ? 'bg-[#E8F8EE] text-[#14A34A] hover:bg-[#DCFCE7]'
                : 'bg-[#14A34A] hover:bg-[#15803D] text-white')
            "
          >
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">check_circle_outline</mat-icon>
            <span>{{ plan.status === 'Completed' ? 'Completed' : 'Mark as Complete' }}</span>
          </button>
        </div>

        <!-- Facility Hierarchy Row -->
        <div class="mt-3.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#6B7280]">
          <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#0D74FF]">local_hospital</mat-icon>
          <span>{{ plan.governorate }}</span>
          <span class="text-[#CBD5E1]">&rsaquo;</span>
          <span>{{ plan.district }}</span>
          <span class="text-[#CBD5E1]">&rsaquo;</span>
          <span>{{ plan.facility }}</span>
          <span class="text-[#CBD5E1]">&rsaquo;</span>
          <span>{{ plan.division }}</span>
        </div>

        <!-- Creation Date & Surveyor Row -->
        <div class="mt-2.5 flex flex-wrap items-center gap-5 text-[12.5px] text-[#6B7280]">
          <div class="inline-flex items-center gap-1.5">
            <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#10B981]">calendar_today</mat-icon>
            <span>Creation Date: {{ plan.creationDateLong }}</span>
          </div>
          <div class="inline-flex items-center gap-1.5">
            <mat-icon class="!text-[16px] !w-[16px] !h-[16px] text-[#8B5CF6]">person_outline</mat-icon>
            <span>Surveyor: {{ plan.surveyor }}</span>
          </div>
        </div>
      </section>

      <!-- Survey Details Card -->
      <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
        <div class="flex items-center gap-2.5 mb-5">
          <span class="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#0D74FF] inline-flex items-center justify-center shrink-0">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">assignment</mat-icon>
          </span>
          <h2 class="text-[15px] font-bold text-[#111827]">Survey Details</h2>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
          <div>
            <div class="text-[11.5px] font-medium text-[#7E869A]">Survey Name</div>
            <div class="mt-1 text-[13.5px] font-medium text-[#111827]">{{ plan.surveyFull }}</div>
          </div>
          <div>
            <div class="text-[11.5px] font-medium text-[#7E869A]">Submission Date</div>
            <div class="mt-1 text-[13.5px] font-medium text-[#111827]">{{ plan.submissionDate }}</div>
          </div>
          <div>
            <div class="text-[11.5px] font-medium text-[#7E869A]">Domain</div>
            <div class="mt-1 text-[13.5px] font-medium text-[#111827]">Patient Safety</div>
          </div>
          <div>
            <div class="text-[11.5px] font-medium text-[#7E869A]">Sub-Domain</div>
            <div class="mt-1 text-[13.5px] font-medium text-[#111827]">Medication Management</div>
          </div>
        </div>

        <!-- Question Accordion Row -->
        <button
          type="button"
          (click)="toggleQuestion()"
          class="w-full text-left bg-[#F7F9FC] hover:bg-[#F1F5F9] rounded-xl px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer"
        >
          <div class="flex items-start gap-2.5">
            <mat-icon
              class="!text-[18px] !w-[18px] !h-[18px] text-[#6B7280] mt-0.5 transition-transform duration-150"
              [class.rotate-90]="questionExpanded()"
            >
              chevron_right
            </mat-icon>
            <span class="text-[13px] font-medium text-[#374151] leading-snug">
              Question: {{ plan.questionFull }}
            </span>
          </div>
          <span class="text-[13px] font-bold text-[#DC2626] tabular-nums shrink-0">
            {{ plan.questionScore }}
          </span>
        </button>

        @if (questionExpanded()) {
          <div class="mt-4 pl-2">
            <div class="flex items-center gap-2 text-[13px] font-semibold text-[#1E2B58] mb-2">
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px] text-[#10B981]">checklist</mat-icon>
              <span>Selected Answer:</span>
            </div>
            <div class="rounded-xl border border-[#EAEDF2] bg-white px-4 py-3 text-[12.5px] font-medium text-[#111827]">
              {{ plan.selectedAnswer }}
            </div>
          </div>
        }
      </section>

      <!-- Action Plan Details Card -->
      <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
        <div class="flex items-center gap-2.5 mb-3.5">
          <span class="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#10B981] inline-flex items-center justify-center shrink-0">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">alt_route</mat-icon>
          </span>
          <h2 class="text-[15px] font-bold text-[#111827]">Action Plan Details</h2>
        </div>

        <div class="space-y-1.5 text-[13px] text-[#374151] leading-relaxed">
          <p>{{ plan.gapDescription }}</p>
          <p>{{ plan.planDescription }}</p>
        </div>
      </section>

      <!-- Contribution Timeline Card -->
      <section class="bg-white rounded-2xl border border-[#EAEDF2] p-5">
        <div class="flex items-center gap-2.5 mb-5">
          <span class="w-8 h-8 rounded-lg bg-[#FEFCE8] text-[#EAB308] inline-flex items-center justify-center shrink-0">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">chat_bubble_outline</mat-icon>
          </span>
          <h2 class="text-[15px] font-bold text-[#111827]">Contribution Timeline</h2>
        </div>

        <!-- Timeline Entries -->
        <div class="space-y-5 mb-6">
          @for (entry of plan.contributions; track entry.id) {
            <div class="relative pl-6">
              <!-- Blue Dot + Vertical Connector -->
              <span class="absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full bg-[#0D74FF]"></span>
              <span class="absolute left-[4.5px] top-5 bottom-[-16px] w-[1.5px] bg-[#E2E8F0]"></span>

              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#CBD5E1]">
                    <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">person</mat-icon>
                  </div>
                  <span class="text-[12.5px] font-semibold text-[#111827]">{{ entry.author }}</span>
                </div>
                <span class="text-[11.5px] text-[#7E869A] tabular-nums">{{ entry.date }}</span>
              </div>

              <p class="mt-2 text-[12.5px] text-[#4B5563]">
                {{ entry.text }}
              </p>
            </div>
          }
        </div>

        <!-- Contribution Input Editor -->
        <form [formGroup]="contributionForm" (ngSubmit)="shareContribution(plan.id)">
          <label for="contribution-text" class="block text-[13px] font-semibold text-[#111827] mb-2">
            Contribution to this Action Plan
          </label>

          <div class="rounded-xl border border-[#E2E6EE] bg-white overflow-hidden focus-within:border-[#0D74FF] transition-colors">
            <!-- Rich Text Toolbar -->
            <div class="px-3 py-2 border-b border-[#F1F3F7] flex flex-wrap items-center gap-1 text-[#4B5563]">
              <button type="button" (click)="clearText()" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Undo">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">undo</mat-icon>
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Redo">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">redo</mat-icon>
              </button>
              <span class="w-px h-4 bg-[#E2E8F0] mx-1"></span>
              <button
                type="button"
                (click)="toggleBold()"
                [class]="'p-1.5 rounded hover:bg-slate-100 cursor-pointer ' + (boldActive() ? 'bg-slate-100 text-[#0D74FF]' : '')"
                title="Bold"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_bold</mat-icon>
              </button>
              <button
                type="button"
                (click)="toggleItalic()"
                [class]="'p-1.5 rounded hover:bg-slate-100 cursor-pointer ' + (italicActive() ? 'bg-slate-100 text-[#0D74FF]' : '')"
                title="Italic"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_italic</mat-icon>
              </button>
              <button
                type="button"
                (click)="toggleUnderline()"
                [class]="'p-1.5 rounded hover:bg-slate-100 cursor-pointer ' + (underlineActive() ? 'bg-slate-100 text-[#0D74FF]' : '')"
                title="Underline"
              >
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_underlined</mat-icon>
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Strikethrough">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_strikethrough</mat-icon>
              </button>
              <span class="w-px h-4 bg-[#E2E8F0] mx-1"></span>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 inline-flex items-center gap-0.5 cursor-pointer" title="Text color">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_color_text</mat-icon>
                <span class="w-2.5 h-2.5 rounded-[2px] bg-[#0D74FF] inline-block ml-0.5"></span>
              </button>
              <span class="w-px h-4 bg-[#E2E8F0] mx-1"></span>
              <button type="button" (click)="textAlign.set('left')" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Align left">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_align_left</mat-icon>
              </button>
              <button type="button" (click)="textAlign.set('center')" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Align center">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_align_center</mat-icon>
              </button>
              <button type="button" (click)="textAlign.set('right')" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Align right">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_align_right</mat-icon>
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Justify">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_align_justify</mat-icon>
              </button>
              <span class="w-px h-4 bg-[#E2E8F0] mx-1"></span>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Bulleted list">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_list_bulleted</mat-icon>
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Numbered list">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_list_numbered</mat-icon>
              </button>
              <button type="button" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Increase indent">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_indent_increase</mat-icon>
              </button>
              <button type="button" (click)="resetFormatting()" class="p-1.5 rounded hover:bg-slate-100 cursor-pointer" title="Clear formatting">
                <mat-icon class="!text-[16px] !w-[16px] !h-[16px]">format_clear</mat-icon>
              </button>
            </div>

            <textarea
              id="contribution-text"
              formControlName="text"
              rows="3"
              placeholder="Type your text here..."
              [class]="
                'w-full px-4 py-3 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none resize-none ' +
                (boldActive() ? 'font-bold ' : '') +
                (italicActive() ? 'italic ' : '') +
                (underlineActive() ? 'underline ' : '') +
                (textAlign() === 'center' ? 'text-center' : textAlign() === 'right' ? 'text-right' : 'text-left')
              "
            ></textarea>
          </div>

          <div class="mt-4 flex justify-center">
            <button
              type="submit"
              class="inline-flex items-center justify-center gap-2 h-10 px-10 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[13px] font-medium transition-colors cursor-pointer"
            >
              <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">send</mat-icon>
              <span>Share</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  `,
})
export class ActionPlanDetailsPage implements OnInit {
  private readonly store = inject(HealthTrackStore);
  private readonly route = inject(ActivatedRoute);

  readonly planId = signal('ap1');
  readonly activePlan = computed(() => this.store.getActionPlanById(this.planId()));
  readonly questionExpanded = signal(true);

  readonly boldActive = signal(false);
  readonly italicActive = signal(false);
  readonly underlineActive = signal(false);
  readonly textAlign = signal<'left' | 'center' | 'right'>('left');

  readonly contributionForm = new FormGroup({
    text: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || 'ap1';
    this.planId.set(id);
    this.store.breadcrumbs.set(['Reports', 'Action Plan']);
    this.store.headerAction.set(null);
  }

  toggleQuestion(): void {
    this.questionExpanded.update((v) => !v);
  }

  toggleBold(): void {
    this.boldActive.update((v) => !v);
  }

  toggleItalic(): void {
    this.italicActive.update((v) => !v);
  }

  toggleUnderline(): void {
    this.underlineActive.update((v) => !v);
  }

  toggleComplete(id: string): void {
    this.store.toggleActionPlanComplete(id);
  }

  shareContribution(planId: string): void {
    const value = this.contributionForm.controls.text.value;
    if (!value.trim()) return;
    this.store.addContribution(planId, value);
    this.contributionForm.reset({ text: '' });
  }

  clearText(): void {
    this.contributionForm.reset({ text: '' });
  }

  resetFormatting(): void {
    this.boldActive.set(false);
    this.italicActive.set(false);
    this.underlineActive.set(false);
    this.textAlign.set('left');
  }
}
