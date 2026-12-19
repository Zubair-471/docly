"use client";

import { useEffect } from "react";
import { withBasePath } from "@/lib/brand";

/**
 * Registers the lightweight offline service worker in production builds.
 * Fails silently in private/restricted browsers or environments without SW support.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    const register = () => {
      try {
        navigator.serviceWorker
          .register(withBasePath("/sw.js"))
          .catch(() => {
            // Ignore registration errors in restricted contexts.
          });
      } catch {
        // Ignore synchronous errors in sandboxed iframes.
      }
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
