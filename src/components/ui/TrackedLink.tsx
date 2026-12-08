'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { pushCtaClick, type CtaLocation } from '@/lib/gtm';

/**
 * next/link that pushes a `cta_click` to GTM. Lets server components tag a
 * CTA without becoming client components themselves.
 */
export default function TrackedLink({
  ctaLocation,
  ctaText,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { ctaLocation: CtaLocation; ctaText: string }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        pushCtaClick(ctaLocation, ctaText);
        onClick?.(e);
      }}
    />
  );
}
