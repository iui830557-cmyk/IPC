import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { DigitalBondFooter, HealthTrackLogo } from '../../shared/brand-marks';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, MatIconModule, HealthTrackLogo, DigitalBondFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen w-full relative flex bg-[#DFE8F2] overflow-hidden">
      <!-- Right-side full-bleed clinical photograph (desktop split) -->
      <div class="hidden lg:block absolute inset-y-0 right-0 w-[53%] bg-gradient-to-br from-[#D7E3F0] to-[#B7CCE0]">
        @if (!imageFailed()) {
          <img
            src="/src/assets/images/login_doctor_clipboard_1796741633373.jpg"
            alt="Doctor reviewing patient safety checklist on a clipboard"
            referrerpolicy="no-referrer"
            (error)="imageFailed.set(true)"
            class="w-full h-full object-cover object-top"
          />
        } @else {
          <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EFF6FF] to-[#DBEAFE] text-[#1E2B58]">
            <div class="text-center space-y-2 px-8">
              <mat-icon class="!text-[56px] !w-[56px] !h-[56px] text-[#0D74FF]">medical_services</mat-icon>
              <p class="text-sm font-semibold">HealthTrack M&amp;E Clinical Monitoring</p>
            </div>
          </div>
        }
        <div class="absolute inset-0 bg-gradient-to-r from-white/10 via-transparent to-transparent pointer-events-none"></div>
      </div>

      <!-- Left White Panel with rounded right corners overlapping the photo -->
      <div
        class="relative z-10 w-full lg:w-[50%] min-h-screen bg-white lg:rounded-r-[24px] flex flex-col justify-between px-6 sm:px-14 xl:px-20 py-8 shadow-[8px_0_32px_rgba(15,23,42,0.06)]"
      >
        <div class="h-4"></div>

        <!-- Centered Form Container -->
        <div class="w-full max-w-[440px] mx-auto my-auto py-8">
          <div class="flex flex-wrap items-center gap-2.5">
            <h1 class="text-[26px] sm:text-[28px] font-bold tracking-tight text-[#111827] leading-tight">
              Welcome to
            </h1>
            <app-healthtrack-logo />
          </div>

          <h2 class="mt-1.5 text-[26px] sm:text-[28px] font-bold tracking-tight text-[#111827] leading-tight">
            Log In to see latest updates.
          </h2>
          <p class="mt-2.5 text-[13.5px] text-[#6B7280]">
            Enter your details to proceed further
          </p>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="mt-8 space-y-5">
            <div>
              <label for="identifier" class="block text-[13px] font-semibold text-[#111827] mb-1.5">
                Email/Phone Number
              </label>
              <div class="relative">
                <input
                  id="identifier"
                  type="text"
                  formControlName="identifier"
                  placeholder="Enter your email or phone number"
                  class="w-full h-11 rounded-[10px] border border-[#E2E6EE] bg-white pl-3.5 pr-10 text-[13.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF] focus:ring-2 focus:ring-[#0D74FF]/15 transition-all"
                />
                <mat-icon
                  class="!text-[19px] !w-[19px] !h-[19px] text-[#9CA3AF] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                >
                  mail_outline
                </mat-icon>
              </div>
            </div>

            <div>
              <label for="password" class="block text-[13px] font-semibold text-[#111827] mb-1.5">
                Password
              </label>
              <div class="relative">
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Enter your password"
                  class="w-full h-11 rounded-[10px] border border-[#E2E6EE] bg-white pl-3.5 pr-10 text-[13.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#0D74FF] focus:ring-2 focus:ring-[#0D74FF]/15 transition-all"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility()"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#4B5563] inline-flex items-center justify-center cursor-pointer"
                  [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                >
                  <mat-icon class="!text-[19px] !w-[19px] !h-[19px]">
                    {{ showPassword() ? 'visibility' : 'visibility_off' }}
                  </mat-icon>
                </button>
              </div>
            </div>

            <!-- Remember me custom radio-circle checkbox -->
            <div class="pt-0.5">
              <button
                type="button"
                (click)="toggleRememberMe()"
                class="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#111827] cursor-pointer select-none"
                role="checkbox"
                [attr.aria-checked]="loginForm.controls.rememberMe.value"
              >
                <span
                  [class]="
                    'w-[18px] h-[18px] rounded-full flex items-center justify-center transition-colors border ' +
                    (loginForm.controls.rememberMe.value
                      ? 'bg-[#0D74FF] border-[#0D74FF]'
                      : 'bg-white border-[#CBD5E1]')
                  "
                >
                  @if (loginForm.controls.rememberMe.value) {
                    <span class="w-[7px] h-[7px] rounded-full bg-white"></span>
                  }
                </span>
                <span>Remember me</span>
              </button>
            </div>

            <button
              type="submit"
              class="w-full h-11 mt-2 rounded-xl bg-[#0D74FF] hover:bg-[#0A62DC] active:scale-[0.995] text-white text-[14px] font-semibold transition-all shadow-[0_2px_8px_rgba(13,116,255,0.22)] cursor-pointer"
            >
              Log In
            </button>
          </form>
        </div>

        <app-digital-bond-footer />
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly router = inject(Router);

  readonly showPassword = signal(false);
  readonly imageFailed = signal(false);

  readonly loginForm = new FormGroup({
    identifier: new FormControl('', { nonNullable: true }),
    password: new FormControl('', { nonNullable: true }),
    rememberMe: new FormControl(true, { nonNullable: true }),
  });

  togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  toggleRememberMe(): void {
    const current = this.loginForm.controls.rememberMe.value;
    this.loginForm.controls.rememberMe.setValue(!current);
  }

  onSubmit(): void {
    this.router.navigateByUrl('/overview');
  }
}
