"use client";

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { useEffect, useState } from "react";

type GoogleMapsStatus = "loading" | "ready" | "error";

let loadPromise: Promise<void> | null = null;

function loadGoogleMaps(apiKey: string): Promise<void> {
  if (!loadPromise) {
    setOptions({ key: apiKey, libraries: ["places"] });
    loadPromise = importLibrary("places").then(() => undefined);
  }
  return loadPromise;
}

export function useGoogleMaps(): {
  status: GoogleMapsStatus;
  google: typeof google | null;
} {
  const [status, setStatus] = useState<GoogleMapsStatus>("loading");
  const [googleMaps, setGoogleMaps] = useState<typeof google | null>(null);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      setStatus("error");
      return;
    }

    let cancelled = false;

    loadGoogleMaps(apiKey)
      .then(() => {
        if (!cancelled) {
          setGoogleMaps(globalThis.google);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { status, google: googleMaps };
}
