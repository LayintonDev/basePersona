"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/card";

export default function ClearCachePage() {
  const router = useRouter();

  const clearEverything = () => {
    // Clear localStorage
    localStorage.clear();

    // Clear sessionStorage
    sessionStorage.clear();

    // Clear service worker cache (if any)
    if ("caches" in window) {
      caches.keys().then((names) => {
        names.forEach((name) => caches.delete(name));
      });
    }

    // Clear cookies
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });

    alert("Cache cleared! The page will now reload.");
    window.location.href = "/dashboard";
  };

  return (
    <div className="container mx-auto p-8 text-center">
      <h1 className="text-3xl font-bold mb-4">Clear All Cache</h1>
      <p className="mb-8">
        This will clear all cached data and reload the page.
      </p>
      <button
        onClick={clearEverything}
        className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
      >
        Clear Cache & Reload
      </button>
    </div>
  );
}
