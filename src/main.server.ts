/**
 * Server entry — used ONLY at build time to prerender every public page to
 * static HTML (angular.json → "outputMode": "static"). No Node server is needed
 * in production: Hostinger keeps serving plain files.
 *
 * Why: crawlers that do not run JavaScript — GPTBot (ChatGPT), ClaudeBot,
 * PerplexityBot, social-link preview bots, and Bing on first pass — previously
 * received an empty <app-root> with only a loading spinner. Each prerendered
 * file now contains the full page content plus its own title, meta, canonical,
 * Open Graph and JSON-LD tags. In the browser Angular hydrates that HTML.
 */
import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { config } from './app/app.config.server';

const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, config, context);

export default bootstrap;
