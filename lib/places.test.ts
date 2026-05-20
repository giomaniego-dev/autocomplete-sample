import { describe, expect, it } from "vitest";
import { parseAddressComponents, type AddressComponent } from "./places";

const completeAddress: AddressComponent[] = [
  { long_name: "1600", short_name: "1600", types: ["street_number"] },
  {
    long_name: "Amphitheatre Parkway",
    short_name: "Amphitheatre Pkwy",
    types: ["route"],
  },
  {
    long_name: "Mountain View",
    short_name: "Mountain View",
    types: ["locality", "political"],
  },
  {
    long_name: "California",
    short_name: "CA",
    types: ["administrative_area_level_1", "political"],
  },
  { long_name: "94043", short_name: "94043", types: ["postal_code"] },
  { long_name: "United States", short_name: "US", types: ["country", "political"] },
];

describe("parseAddressComponents", () => {
  it("parses a complete US address (street + city + state + zip)", () => {
    expect(parseAddressComponents(completeAddress)).toEqual({
      line1: "1600 Amphitheatre Parkway",
      city: "Mountain View",
      state: "CA",
      zip: "94043",
    });
  });

  it("returns an empty zip when postal_code is missing", () => {
    const withoutZip = completeAddress.filter(
      (c) => !c.types.includes("postal_code"),
    );

    expect(parseAddressComponents(withoutZip)).toEqual({
      line1: "1600 Amphitheatre Parkway",
      city: "Mountain View",
      state: "CA",
      zip: "",
    });
  });
});
