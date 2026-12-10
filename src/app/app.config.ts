import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withNavigationErrorHandler } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withNavigationErrorHandler((navError) => {
        const message =
          navError.error instanceof Error
            ? navError.error.message
            : String(navError.error ?? '');
        if (
          typeof window !== 'undefined' &&
          (message.includes('Failed to fetch dynamically imported module') ||
            message.includes('ChunkLoadError') ||
            message.includes('Importing a module script failed'))
        ) {
          try {
            const key = 'ht_chunk_reload_at';
            const last = Number(window.sessionStorage.getItem(key) || '0');
            const now = Date.now();
            if (now - last > 5000) {
              window.sessionStorage.setItem(key, String(now));
              window.location.assign(navError.url);
            }
          } catch {
            window.location.assign(navError.url);
          }
        }
      }),
    ),
  ],
};
