import { State } from 'country-state-city';

// Australian states. WooCommerce stores the code (`VIC`, `NSW`…), which
// matches country-state-city's isoCode; people should see the name.
export const AU_STATES = State.getStatesOfCountry('AU');

function findState(value) {
  if (!value) return null;
  const v = String(value).trim().toLowerCase();
  return (
    AU_STATES.find(
      s => s.isoCode.toLowerCase() === v || s.name.toLowerCase() === v,
    ) || null
  );
}

// "Victoria" or "VIC" → "VIC". Unknown values are returned unchanged.
export function toStateCode(value) {
  return findState(value)?.isoCode ?? value ?? '';
}

// "VIC" or "Victoria" → "Victoria". Unknown values are returned unchanged.
export function toStateName(value) {
  return findState(value)?.name ?? value ?? '';
}
