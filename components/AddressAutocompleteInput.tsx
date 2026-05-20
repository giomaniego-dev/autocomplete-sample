"use client";

import { parseAddressComponents, type ParsedAddress } from "@/lib/places";
import { useGoogleMaps } from "@/lib/useGoogleMaps";
import { useEffect, useRef } from "react";

type AddressAutocompleteInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect: (address: ParsedAddress) => void;
};

export function AddressAutocompleteInput({
  id,
  label,
  value,
  onChange,
  onPlaceSelect,
}: AddressAutocompleteInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const onPlaceSelectRef = useRef(onPlaceSelect);
  onPlaceSelectRef.current = onPlaceSelect;
  const { status, google: googleMaps } = useGoogleMaps();

  useEffect(() => {
    if (status !== "ready" || !googleMaps || !inputRef.current) {
      return;
    }

    const autocomplete = new googleMaps.maps.places.Autocomplete(
      inputRef.current,
      {
        componentRestrictions: { country: "us" },
        fields: ["address_components"],
        types: ["address"],
      },
    );

    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place.address_components) {
        return;
      }

      onPlaceSelectRef.current(
        parseAddressComponents(place.address_components),
      );
    });

    return () => {
      googleMaps.maps.event.removeListener(listener);
    };
  }, [status, googleMaps]);

  const statusMessage =
    status === "loading"
      ? "Loading address suggestions…"
      : status === "error"
        ? "Address suggestions unavailable. You can still enter your address manually."
        : null;

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type="text"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-300 px-3 py-2 text-base outline-none focus:border-green-800 focus:ring-1 focus:ring-green-800"
        aria-describedby={statusMessage ? `${id}-status` : `${id}-hint`}
        aria-invalid={status === "error"}
      />
      <p id={`${id}-hint`} className="mt-1 text-sm text-gray-600">
        PO Boxes and addresses not listed can be entered manually.
      </p>
      {statusMessage && (
        <p
          id={`${id}-status`}
          role={status === "error" ? "alert" : "status"}
          className={`mt-1 text-sm ${
            status === "error" ? "text-red-700" : "text-gray-600"
          }`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
}
