import { RenderMode, ServerRoute } from '@angular/ssr';

/** Todo se prerenderiza a HTML estático (S3 + CloudFront). */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
