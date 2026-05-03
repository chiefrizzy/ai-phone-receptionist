export type AvailabilitySlot = {
  startTime: string;
  label: string;
};

export function getMockAvailability(): AvailabilitySlot[] {
  return [
    { startTime: "2026-05-04T09:30:00-07:00", label: "Mon, May 4 at 9:30 AM" },
    { startTime: "2026-05-04T14:00:00-07:00", label: "Mon, May 4 at 2:00 PM" },
    { startTime: "2026-05-05T11:15:00-07:00", label: "Tue, May 5 at 11:15 AM" }
  ];
}
