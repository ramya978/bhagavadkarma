import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * 404 page — rendered for any URL that matches no route (the `**` wildcard).
 *
 * Why it exists: without a wildcard route an unknown URL rendered an empty
 * <main> with HTTP 200 (a "soft 404" that Google may index as thin content).
 * This page reuses the theme's own `.page-header` and `.error-page` styles and
 * image (custom.css §33), links visitors back to key pages, and SeoService
 * marks it `noindex`. The build also writes it to /404.html so the host can
 * return a real 404 status (see public/.htaccess → ErrorDocument).
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
})
export class NotFoundComponent {}
