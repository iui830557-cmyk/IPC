import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { filter } from 'rxjs';
import { HealthTrackStore } from '../data/health-track.store';
import { DigitalBondFooter, HealthTrackLogo, MinistryEmblem } from '../shared/brand-marks';

@Component({
  selector: 'app-dashboard-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    HealthTrackLogo,
    DigitalBondFooter,
    MinistryEmblem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeHeaderPopovers()',
  },
  template: `
    <div class="min-h-screen flex bg-[#F7F9FC] text-[#111827]">
      <!-- Mobile Backdrop -->
      @if (store.mobileSidebarOpen()) {
        <button
          type="button"
          class="fixed inset-0 bg-slate-900/30 z-30 lg:hidden backdrop-blur-[1px] cursor-default"
          (click)="store.mobileSidebarOpen.set(false)"
          aria-label="Close navigation menu"
        ></button>
      }

      <!-- Left Sidebar -->
      <aside
        [class]="
          'fixed lg:sticky top-0 left-0 z-40 h-screen bg-white border-r border-[#EAEDF2] flex flex-col justify-between transition-all duration-200 shrink-0 ' +
          (store.sidebarCollapsed() ? 'lg:w-[76px] ' : 'lg:w-[224px] ') +
          (store.mobileSidebarOpen() ? 'translate-x-0 w-[236px]' : '-translate-x-full lg:translate-x-0')
        "
      >
        <div>
          <!-- Brand Header inside Sidebar -->
          <div class="h-[64px] px-4 flex items-center justify-between border-b border-transparent">
            <a
              routerLink="/overview"
              class="flex items-center focus:outline-none"
              (click)="store.mobileSidebarOpen.set(false)"
            >
              <app-healthtrack-logo [iconOnly]="store.sidebarCollapsed()" [useImageLogo]="true" />
            </a>
            <button
              type="button"
              (click)="toggleSidebar()"
              class="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-md text-[#64748B] hover:text-[#0D74FF] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
              [attr.aria-label]="store.sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">
                {{ store.sidebarCollapsed() ? 'last_page' : 'first_page' }}
              </mat-icon>
            </button>
            <button
              type="button"
              (click)="store.mobileSidebarOpen.set(false)"
              class="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded-md text-[#64748B] hover:bg-slate-100"
              aria-label="Close navigation menu"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </button>
          </div>

          <!-- Reports Section -->
          <nav class="mt-2 px-0 space-y-1" aria-label="Main navigation">
            <div
              [class]="
                'flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-semibold text-[#1E2B58] ' +
                (store.sidebarCollapsed() ? 'justify-center' : '')
              "
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#1E2B58]">bar_chart</mat-icon>
              @if (!store.sidebarCollapsed()) {
                <span>Reports</span>
              }
            </div>

            <a
              routerLink="/overview"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              [routerLinkActiveOptions]="{ exact: false }"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Overview"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">dashboard</mat-icon>
              } @else {
                <span>Overview</span>
              }
            </a>

            <a
              routerLink="/survey-level"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Survey Level"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">poll</mat-icon>
              } @else {
                <span>Survey Level</span>
              }
            </a>

            <a
              routerLink="/sector-level"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Sector Level"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">account_tree</mat-icon>
              } @else {
                <span>Sector Level</span>
              }
            </a>

            <a
              routerLink="/visit-results"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Visit Results"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">event_available</mat-icon>
              } @else {
                <span>Visit Results</span>
              }
            </a>

            <a
              routerLink="/surveyor-statistics"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Surveyor Statistics"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">assignment_ind</mat-icon>
              } @else {
                <span>Surveyor Statistics</span>
              }
            </a>

            <a
              routerLink="/action-plan"
              routerLinkActive="bg-[#F4F8FF] !text-[#0D74FF] font-semibold before:opacity-100"
              (click)="store.mobileSidebarOpen.set(false)"
              class="relative flex items-center py-2.5 px-6 text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] hover:bg-[#F8FAFC] transition-colors before:content-[''] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3.5px] before:rounded-r-full before:bg-[#0D74FF] before:opacity-0"
              [class.justify-center]="store.sidebarCollapsed()"
              [class.px-0]="store.sidebarCollapsed()"
              title="Action Plan"
            >
              @if (store.sidebarCollapsed()) {
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">playlist_add_check</mat-icon>
              } @else {
                <span>Action Plan</span>
              }
            </a>
          </nav>
        </div>

        <!-- Bottom User Profile -->
        <div class="border-t border-[#F1F3F7] p-3.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center text-[#94A3B8] shrink-0">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">person</mat-icon>
              </div>
              @if (!store.sidebarCollapsed()) {
                <div class="min-w-0">
                  <div class="text-[12px] font-semibold text-[#111827] truncate">Sara Ahmed</div>
                  <div class="text-[11px] text-[#7E869A] truncate">Sarahahmed12&#64;gmail....</div>
                </div>
              }
            </div>
            <button
              type="button"
              (click)="logout()"
              class="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#EF4444] hover:bg-[#FEF2F2] transition-colors shrink-0 cursor-pointer"
              title="Log out"
              aria-label="Log out"
            >
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">logout</mat-icon>
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Right Workspace -->
      <div class="flex-1 flex flex-col min-w-0">
        <!-- Top Header -->
        <header class="sticky top-0 z-20 min-h-[64px] py-2 bg-white border-b border-[#EAEDF2] px-4 lg:px-6 flex items-center justify-between gap-4">
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              (click)="store.mobileSidebarOpen.set(true)"
              class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#475569] hover:bg-slate-100 shrink-0"
              aria-label="Open menu"
            >
              <mat-icon class="!text-[20px] !w-[20px] !h-[20px]">menu</mat-icon>
            </button>

            <!-- Breadcrumbs matching exact >> double-chevron style -->
            <nav aria-label="Breadcrumb" class="flex items-center flex-wrap gap-x-2 gap-y-0.5 min-w-0">
              @for (crumb of store.breadcrumbs(); track $index; let last = $last) {
                @if ($index > 0) {
                  <span class="text-[#94A3B8] text-[13px] select-none shrink-0" aria-hidden="true">&raquo;</span>
                }
                <button
                  type="button"
                  (click)="onBreadcrumbClick($index, crumb)"
                  [class]="
                    last
                      ? 'text-[17px] lg:text-[20px] font-bold text-[#1E2B58] tracking-tight text-left'
                      : 'text-[13px] font-medium text-[#7E869A] hover:text-[#1E2B58] transition-colors truncate cursor-pointer'
                  "
                >
                  {{ crumb }}
                </button>
              }
            </nav>
          </div>

          <!-- Right Action Cluster -->
          <div class="flex items-center gap-2.5 shrink-0 relative">
            @if (store.headerAction(); as action) {
              <button
                type="button"
                (click)="action.action()"
                class="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] text-white text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
              >
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">{{ action.icon }}</mat-icon>
                <span>{{ action.label }}</span>
              </button>
            }

            <!-- Download button + Export Popover -->
            <div class="relative" #exportWrap>
              <button
                type="button"
                (click)="toggleExportMenu()"
                class="w-9 h-9 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                title="Export current report"
                aria-label="Export current report"
                [attr.aria-expanded]="store.exportMenuOpen()"
                aria-haspopup="menu"
              >
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">download</mat-icon>
              </button>

              @if (store.exportMenuOpen()) {
                <div
                  class="absolute right-0 mt-2.5 w-[202px] bg-white rounded-2xl border border-[#EAEDF2] shadow-[0_12px_32px_rgba(15,23,42,0.14)] p-2 z-50"
                  role="menu"
                  aria-label="Export format"
                >
                  @if (!isDetailExportPage()) {
                    <button
                      type="button"
                      (click)="exportAs('excel')"
                      role="menuitem"
                      class="w-full px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] flex items-center gap-3 text-[13.5px] font-normal text-[#111827] transition-colors cursor-pointer"
                    >
                      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="6" y="3" width="15" height="4.5" rx="1" fill="#33C481" />
                        <rect x="6" y="7.5" width="15" height="4.5" fill="#21A366" />
                        <rect x="6" y="12" width="15" height="4.5" fill="#107C41" />
                        <rect x="6" y="16.5" width="15" height="4.5" rx="1" fill="#185C37" />
                        <rect x="13" y="3" width="8" height="18" rx="1" fill="#000000" fill-opacity="0.08" />
                        <rect x="2" y="6.5" width="11" height="11" rx="1.5" fill="#107C41" />
                        <path d="M5.1 9.5L7.5 12.1L9.9 9.5H11.2L8.2 12.8L11.3 16.2H10L7.5 13.4L5 16.2H3.7L6.8 12.8L3.8 9.5H5.1Z" fill="#FFFFFF" />
                      </svg>
                      <span>as Excel File</span>
                    </button>
                  } @else {
                    <button
                      type="button"
                      (click)="exportAs('word')"
                      role="menuitem"
                      class="w-full px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] flex items-center gap-3 text-[13.5px] font-normal text-[#111827] transition-colors cursor-pointer"
                    >
                      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="6" y="3" width="15" height="4.5" rx="1" fill="#41A5EE" />
                        <rect x="6" y="7.5" width="15" height="4.5" fill="#2B7CD3" />
                        <rect x="6" y="12" width="15" height="4.5" fill="#185ABD" />
                        <rect x="6" y="16.5" width="15" height="4.5" rx="1" fill="#103F91" />
                        <rect x="2" y="6.5" width="11" height="11" rx="1.5" fill="#185ABD" />
                        <path d="M4.2 9.5H5.5L6.4 13.8L7.4 9.5H8.5L9.5 13.8L10.4 9.5H11.6L10.1 15.8H8.9L8 11.7L7 15.8H5.8L4.2 9.5Z" fill="#FFFFFF" />
                      </svg>
                      <span>as Word File</span>
                    </button>

                    <button
                      type="button"
                      (click)="exportAs('pdf')"
                      role="menuitem"
                      class="w-full px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] flex items-center gap-3 text-[13.5px] font-normal text-[#111827] transition-colors cursor-pointer"
                    >
                      <svg class="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M6.5 2.5H14.5L19 7V20C19 20.8284 18.3284 21.5 17.5 21.5H6.5C5.67157 21.5 5 20.8284 5 20V4C5 3.17157 5.67157 2.5 6.5 2.5Z"
                          stroke="#EF4444"
                          stroke-width="1.35"
                          fill="#FFFFFF"
                        />
                        <path d="M14.5 2.5V7H19" stroke="#EF4444" stroke-width="1.35" stroke-linejoin="round" />
                        <path
                          d="M11.6 7.4C11.3 9.7 10.2 12.6 8.9 14.3C10.4 13.6 12.8 12.9 14.9 13.2C13.7 12 12.3 9.7 11.6 7.4Z"
                          stroke="#EF4444"
                          stroke-width="1.15"
                          stroke-linejoin="round"
                        />
                        <text x="12" y="19.3" text-anchor="middle" fill="#374151" font-size="5.2" font-weight="700" font-family="Arial, sans-serif">
                          PDF
                        </text>
                      </svg>
                      <span>as PDF File</span>
                    </button>
                  }
                </div>
              }
            </div>

            <!-- Notification Bell + Popover -->
            <div class="relative" #notifWrap>
              <button
                type="button"
                (click)="toggleNotifications()"
                class="relative w-9 h-9 rounded-full bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0D74FF] inline-flex items-center justify-center transition-colors cursor-pointer"
                title="Notifications"
                aria-label="Notifications"
              >
                <mat-icon class="!text-[19px] !w-[19px] !h-[19px]">notifications_none</mat-icon>
                @if (store.unreadNotificationsCount() > 0) {
                  <span class="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-[#EFF6FF]"></span>
                }
              </button>

              @if (store.notificationsOpen()) {
                <div
                  class="absolute right-0 mt-2.5 w-[320px] sm:w-[390px] bg-white rounded-xl border border-[#EAEDF2] shadow-[0_12px_32px_rgba(15,23,42,0.12)] overflow-hidden z-50"
                  role="dialog"
                  aria-label="Notifications"
                >
                  <div class="divide-y divide-[#F1F3F7]">
                    @for (item of store.notifications(); track item.id) {
                      <button
                        type="button"
                        (click)="onNotificationClick(item.id)"
                        [class]="
                          'w-full text-left px-4 py-3.5 transition-colors relative cursor-pointer ' +
                          (item.unread ? 'bg-[#F0F7FF] hover:bg-[#E6F1FF]' : 'bg-white hover:bg-[#F8FAFC]')
                        "
                      >
                        <div class="flex items-start justify-between gap-3">
                          <div class="text-[14px] font-semibold text-[#111827] leading-snug">
                            {{ item.title }}
                          </div>
                          @if (item.unread) {
                            <span class="w-2.5 h-2.5 rounded-full bg-[#EF4444] shrink-0 mt-1"></span>
                          }
                        </div>
                        <p class="mt-1 text-[12.5px] text-[#4B5563] leading-relaxed">
                          {{ item.message }}
                        </p>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Ministry of Health Emblem -->
            <app-ministry-emblem />
          </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 p-4 sm:p-5 lg:p-6">
          <router-outlet />
        </main>

        <!-- Footer -->
        <app-digital-bond-footer />
      </div>
    </div>
  `,
})
export class DashboardShell {
  readonly store = inject(HealthTrackStore);
  private readonly router = inject(Router);
  private readonly exportWrap = viewChild<ElementRef<HTMLElement>>('exportWrap');
  private readonly notifWrap = viewChild<ElementRef<HTMLElement>>('notifWrap');

  readonly currentUrl = signal(this.router.url);
  readonly isDetailExportPage = computed(() => {
    const path = this.currentUrl().split('?')[0].split('#')[0];
    return path.startsWith('/survey-details') || path.startsWith('/action-plan/details');
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.closeHeaderPopovers();
      });
  }

  toggleSidebar(): void {
    this.store.sidebarCollapsed.update((v) => !v);
  }

  onDocumentClick(event: Event): void {
    const target = event.target as Node | null;
    if (
      this.store.exportMenuOpen() &&
      !(target && this.exportWrap()?.nativeElement.contains(target))
    ) {
      this.store.exportMenuOpen.set(false);
    }
    if (
      this.store.notificationsOpen() &&
      !(target && this.notifWrap()?.nativeElement.contains(target))
    ) {
      this.store.notificationsOpen.set(false);
    }
  }

  closeHeaderPopovers(): void {
    if (this.store.notificationsOpen()) {
      this.store.notificationsOpen.set(false);
    }
    if (this.store.exportMenuOpen()) {
      this.store.exportMenuOpen.set(false);
    }
  }

  toggleExportMenu(): void {
    this.store.notificationsOpen.set(false);
    this.store.exportMenuOpen.update((v) => !v);
  }

  toggleNotifications(): void {
    this.store.exportMenuOpen.set(false);
    this.store.notificationsOpen.update((v) => !v);
  }

  onNotificationClick(id: string): void {
    this.store.markNotificationRead(id);
  }

  onBreadcrumbClick(index: number, crumb: string): void {
    if (crumb === 'Reports' || crumb === 'Overview') {
      this.router.navigateByUrl('/overview');
    } else if (crumb === 'Survey Level') {
      this.router.navigateByUrl('/survey-level');
    } else if (crumb === 'Patient Satisfaction' || crumb.startsWith('Patient Sat')) {
      this.router.navigateByUrl('/survey-level/domains');
    } else if (crumb.startsWith('Infection Pr')) {
      this.router.navigateByUrl('/survey-level/subdomains');
    } else if (crumb.startsWith('Subdomai')) {
      this.router.navigateByUrl('/survey-level/questions');
    } else if (crumb === 'Sector Level') {
      this.router.navigateByUrl('/sector-level');
    } else if (crumb === 'Visit Results') {
      this.router.navigateByUrl('/visit-results');
    } else if (crumb === 'Cairo') {
      this.router.navigateByUrl('/visit-results/directorate');
    } else if (crumb.startsWith('Governorate')) {
      const parent = this.store.breadcrumbs()[1] ?? '';
      if (parent === 'Visit Results') {
        this.router.navigateByUrl('/visit-results/hospitals');
      } else {
        this.router.navigateByUrl('/sector-level/governorate');
      }
    } else if (crumb === 'Facilities') {
      this.router.navigateByUrl('/sector-level/facilities');
    } else if (crumb.startsWith('Facility')) {
      this.router.navigateByUrl('/sector-level/facility-surveys');
    } else if (crumb === 'Critical alerts') {
      this.router.navigateByUrl('/overview/critical-alerts');
    } else if (crumb === 'Action Plan') {
      this.router.navigateByUrl('/action-plan');
    } else if (crumb.startsWith('Surveyor')) {
      this.router.navigateByUrl('/surveyor-statistics');
    } else if (crumb.startsWith('Hassan')) {
      this.router.navigateByUrl('/surveyor-statistics/surveys');
    } else if (crumb === 'Survey 1') {
      const parent = this.store.breadcrumbs()[1] ?? '';
      if (parent.startsWith('Surveyor')) {
        this.router.navigateByUrl('/surveyor-statistics/details');
      } else {
        this.router.navigateByUrl('/sector-level/survey-submissions');
      }
    } else if (index === 0) {
      this.router.navigateByUrl('/overview');
    }
  }

  exportAs(format: 'excel' | 'word' | 'pdf'): void {
    this.store.exportMenuOpen.set(false);
    this.store.exportReport(format, this.store.breadcrumbs());
  }

  logout(): void {
    this.store.notificationsOpen.set(false);
    this.store.exportMenuOpen.set(false);
    this.router.navigateByUrl('/login');
  }
}
