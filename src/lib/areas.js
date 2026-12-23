// Lagos delivery areas and fees (placeholders: change them to match how you really deliver).
// The fee is set once per group, in naira.
export const AREA_GROUPS = [
  { label: "Mainland", fee: 2500, areas: ["Ikeja", "Yaba", "Surulere", "Mushin", "Oshodi", "Maryland", "Gbagada", "Magodo"] },
  { label: "Island", fee: 3500, areas: ["Victoria Island", "Ikoyi", "Lekki", "Apapa"] },
  { label: "Outer Lagos", fee: 5000, areas: ["Ajah", "Ikorodu", "Epe", "Badagry"] },
];

// Returns the delivery fee for an area name, or null if the area is not in the list.
export function getDeliveryFee(area) {
  const group = AREA_GROUPS.find((g) => g.areas.includes(area));
  return group ? group.fee : null;
}
