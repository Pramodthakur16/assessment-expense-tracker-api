import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Mark a controller or route handler as public — bypasses the global ApiKeyGuard.
 * Use sparingly (e.g., health check endpoint).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
