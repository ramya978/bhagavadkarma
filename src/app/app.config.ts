import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      // Routes are lazy-loaded (see app.routes.ts). PreloadAllModules quietly
      // downloads the route chunks in the background after the first paint, so
      // the initial bundle stays small while navigation remains instant.
      withPreloading(PreloadAllModules)
    ),
    // Pages are prerendered to static HTML at build time (app.routes.server.ts).
    // Hydration lets Angular adopt that HTML instead of throwing it away and
    // re-rendering — no flash, no duplicate work. Event replay captures clicks
    // made before hydration finishes and replays them afterwards.
    provideClientHydration(withEventReplay()),
  ],
};
