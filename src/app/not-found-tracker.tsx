'use client';

import { useEffect } from 'react';
import { pushEvent } from '@/lib/gtm';

export default function NotFoundTracker() {
  useEffect(() => {
    pushEvent('page_not_found', { page_referrer: document.referrer || '(direct)' });
  }, []);
  return null;
}
