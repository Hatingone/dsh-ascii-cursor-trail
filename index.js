/** Host half: validates and persists the live-synced appearance settings. */
import z from './vendor/schemastery/index.mjs';

export const Config = z.object({
  size: z.number()
    .min(0.5)
    .max(2)
    .step(0.05)
    .default(1)
    .description('Scale of every trail glyph relative to the default size (1 = 100%).')
    .volatile(),
  opacity: z.number()
    .min(0.1)
    .max(1)
    .step(0.05)
    .default(0.5)
    .description('Maximum trail glyph opacity (0.5 = 50%, 1 = fully opaque).')
    .volatile(),
});

export function apply() {}
