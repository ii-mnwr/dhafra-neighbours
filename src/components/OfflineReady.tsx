"use client";
import { useEffect } from "react";

// Registers the service worker that lets "My cards" open without signal (public/sw.js).
export function OfflineReady() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const url = process.env.NODE_ENV === "production" ? "/sw.js" : "/sw.js?dev=1";
    navigator.serviceWorker.register(url, { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
