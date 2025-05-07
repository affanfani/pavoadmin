import { Loader } from "@googlemaps/js-api-loader";

export async function getAddress(
  AddressAutocomplete,
  AddressCity,
  AddressState,
  AddressZip,
  id
) {
  // Set API key and API version
  const loader = new Loader({
    apiKey: import.meta.env.GOOGLE_ADDRESS_AUTOCOMPLETE,
    version: "weekly",
  });

  // Import the API library
  const Places = await loader.importLibrary("places");

  // The input element needs to be passed to the API
  const input = document.getElementById(id);

  // Options to be passed to the API
  const options = {
    componentRestrictions: { country: "us" },
    fields: ["address_components"],
  };

  // Create a new instance of the import
  const autocomplete = new Places.Autocomplete(input, options);

  // Parse results and display them on their respective fields
  autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();
    const parsedAddress = parseAddress(place.address_components);
    AddressAutocomplete.value =
      parsedAddress.street_number + " " + parsedAddress.address;
    AddressCity.value = parsedAddress.city;
    AddressState.value = parsedAddress.state;
    AddressZip.value = parsedAddress.zip;
  });
}

export async function getAddressByRef(ref, id) {
  // Set API key and API version
  const loader = new Loader({
    apiKey: import.meta.env.GOOGLE_ADDRESS_AUTOCOMPLETE,
    version: "weekly",
  });

  // Import the API library

  const Places = await loader.importLibrary("places");

  // The input element needs to be passed to the API
  const input = document.getElementById(id);

  console.log("Tag", input);

  // Options to be passed to the API
  const options = {
    componentRestrictions: { country: "us" },
    fields: ["address_components"],
  };

  // Create a new instance of the import
  const autocomplete = new Places.Autocomplete(input, options);

  // Parse results and display them on their respective fields
  autocomplete.addListener("place_changed", () => {
    console.log("called");
    const place = autocomplete.getPlace();
    const parsedAddress = parseAddress(place.address_components);
    ref.AddressAutocomplete =
      parsedAddress.street_number + " " + parsedAddress.address;
    ref.AddressCity = parsedAddress.city;
    ref.AddressState = parsedAddress.state;
    ref.AddressZip = parsedAddress.zip;
  });
}

function parseAddress(addressComponents) {
  const parsedAddress = {
    street_number: "",
    address: "",
    city: "",
    state: "",
    zip: "",
  };

  addressComponents.forEach(function (item) {
    if (item.types.includes("street_number")) {
      parsedAddress.street_number = item.long_name;
    }
    if (item.types.includes("route")) {
      parsedAddress.address = item.long_name;
    }
    if (item.types.includes("locality")) {
      parsedAddress.city = item.long_name;
    }
    if (item.types.includes("administrative_area_level_1")) {
      parsedAddress.state = item.short_name;
    }
    if (item.types.includes("postal_code")) {
      parsedAddress.zip = item.long_name;
    }
  });

  return parsedAddress;
}
