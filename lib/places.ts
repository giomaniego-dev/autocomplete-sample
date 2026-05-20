/**
 * Address parsing + Google Places API client.
 *
 * Implement the functions in this file to support the address autocomplete feature.
 * See README.md for full requirements.
 */

/** Normalized US address shape used by the checkout form. */
export type ParsedAddress = {
  line1: string;
  city: string;
  state: string;
  zip: string;
};

/**
 * A single component returned by Google Places.
 * See: https://developers.google.com/maps/documentation/places/web-service/details
 */
export type AddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

function findComponent(
  components: AddressComponent[],
  type: string,
): AddressComponent | undefined {
  return components.find((c) => c.types.includes(type));
}

/**
 * Convert Google Places `address_components` into the form's structured shape.
 *
 * Notes:
 * - `line1` should be `street_number + " " + route` when both exist.
 * - `state` should be the short_name of `administrative_area_level_1` (e.g. "CA").
 * - `zip` should be `postal_code` (long_name).
 * - Missing components should result in empty strings (do not throw).
 */
export function parseAddressComponents(
  components: AddressComponent[],
): ParsedAddress {
  const streetNumber =
    findComponent(components, "street_number")?.long_name ?? "";
  const route = findComponent(components, "route")?.long_name ?? "";
  const line1 = [streetNumber, route].filter(Boolean).join(" ").trim();

  const city =
    findComponent(components, "locality")?.long_name ??
    findComponent(components, "postal_town")?.long_name ??
    findComponent(components, "sublocality")?.long_name ??
    "";

  const state =
    findComponent(components, "administrative_area_level_1")?.short_name ??
    "";

  const zip = findComponent(components, "postal_code")?.long_name ?? "";

  return { line1, city, state, zip };
}
