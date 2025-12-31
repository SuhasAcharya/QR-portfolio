"use client";

import { SessionProvider } from "next-auth/react";
import { useEffect } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Remove browser extension attributes that cause hydration mismatches
    // This runs after React hydration to clean up extension-injected attributes
    const removeExtensionAttrs = () => {
      const attrs = ['bis_skin_checked', 'data-new-gr-c-s-check-loaded', 'data-gr-ext-installed'];
      document.querySelectorAll('*').forEach(el => {
        attrs.forEach(attr => {
          if (el.hasAttribute(attr)) {
            el.removeAttribute(attr);
          }
        });
      });
    };

    // Run after React has hydrated
    const timeoutId = setTimeout(removeExtensionAttrs, 100);
    
    return () => clearTimeout(timeoutId);
  }, []);

  return <SessionProvider>{children}</SessionProvider>;
}

