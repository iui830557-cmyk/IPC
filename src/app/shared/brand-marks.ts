import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-healthtrack-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex items-center gap-2 select-none">
      @if (useImageLogo()) {
        @if (iconOnly()) {
          <div class="w-9 h-10 overflow-hidden shrink-0">
            <img
              src="/assets/aistudio/Frame_1_51aa38a9.png"
              alt="HealthTrack M&amp;E"
              class="h-10 w-auto max-w-none object-left"
              referrerpolicy="no-referrer"
            />
          </div>
        } @else {
          <img
            src="/assets/aistudio/Frame_1_51aa38a9.png"
            alt="HealthTrack M&amp;E"
            class="h-10 w-auto max-w-[152px] object-contain"
            referrerpolicy="no-referrer"
          />
        }
      } @else {
        <div class="flex flex-col items-center leading-none">
          <svg
            [class]="compact() ? 'w-7 h-7' : 'w-8 h-8'"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <!-- Outer blue magnifying ring + handle -->
            <circle cx="19" cy="18" r="12.5" stroke="#0D74FF" stroke-width="2.4" />
            <path
              d="M10 27L4.5 32.5"
              stroke="#0D74FF"
              stroke-width="2.8"
              stroke-linecap="round"
            />
            <!-- Inner light blue dashed arc -->
            <path
              d="M11 14C12.5 10.5 16 8.5 19.8 8.8"
              stroke="#38BDF8"
              stroke-width="1.6"
              stroke-linecap="round"
            />
            <!-- Green ECG pulse inside -->
            <path
              d="M9.5 18.5H13.5L15.5 13L18.5 23.5L21.5 14.5L23.5 19.5L25 18.5H28.5"
              stroke="#16A34A"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="text-[9px] font-extrabold tracking-tight text-[#0D74FF] -mt-0.5">M&amp;E</span>
        </div>
        @if (!iconOnly()) {
          <span class="text-[13px] font-bold tracking-tight text-[#0D74FF] whitespace-nowrap">
            HealthTrack
          </span>
        }
      }
    </div>
  `,
})
export class HealthTrackLogo {
  readonly compact = input(false);
  readonly iconOnly = input(false);
  readonly useImageLogo = input(false);
}

@Component({
  selector: 'app-digital-bond-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="w-full py-3 flex items-center justify-center gap-1.5 text-[11px] text-[#94A3B8] select-none">
      <span>Powered by</span>
      <span class="inline-flex items-center gap-1">
        <img
          src="/assets/aistudio/DB_-_Logo_29b38c4f.png"
          alt="Digital Bond"
          class="h-8 w-auto object-contain mix-blend-multiply"
          referrerpolicy="no-referrer"
        />
        <span class="font-semibold text-[#94A3B8]">Digital Bond</span>
      </span>
    </footer>
  `,
})
export class DigitalBondFooter {}

@Component({
  selector: 'app-ministry-emblem',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="w-9 h-9 flex items-center justify-center shrink-0"
      title="Ministry of Health &amp; Population"
    >
      <img
        src="/assets/aistudio/logo_f6acb3f5.png"
        alt="Ministry of Health &amp; Population"
        class="w-9 h-9 object-contain"
        referrerpolicy="no-referrer"
      />
    </div>
  `,
})
export class MinistryEmblem {}
