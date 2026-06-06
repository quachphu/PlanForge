---
name: Address Autofill
type: roadmap
status: not-started
description: Type a US address and let PlanForge pull the lot dimensions directly from public parcel records.
requires: []
effort: small
---

Most users know their address. Almost none know their lot is exactly 78 feet wide and 122 feet deep. Address Autofill removes the lookup step: type an address, get the dimensions.

## What it looks like

- An "Address" field appears at the top of the new project form
- As the user types, matching US addresses appear in a dropdown
- Selecting one prefills lot width, depth, city, and state automatically
- The prefilled numbers are fully editable — the user sees the values and can override them
- If no parcel data is found for the address, the form stays manually editable with a note: "No parcel data found. Enter dimensions manually."
- A small annotation below the lot dimension inputs: "From public records. Verify before committing."

## Key details

- US addresses only (consistent with the platform's US-only scope)
- Lot dimensions are rounded to the nearest foot
- The address field is additive — users who prefer manual entry can ignore it entirely
- Manual entry remains the fallback path; nothing is blocked if parcel data is unavailable

~~~
New backend method: `lookupParcel({ address: string })` returning `{ lotWidthFt, lotDepthFt, city, state, formattedAddress }`. Use a parcel data API (e.g., Regrid, ATTOM, or similar) via the MindStudio integrations layer. Address autocomplete hits the same or a geocoder API first, then resolves coordinates to a parcel record. No data is stored — purely a read-through lookup.
~~~
