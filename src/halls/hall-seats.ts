/** Розгортає схему залу в перелік місць: ряд 1 місця 1..N, ряд 2 ... */
export function buildSeats(rows: number, seatsPerRow: number): { row: number; seat: number }[] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: seatsPerRow }, (_, s) => ({ row: r + 1, seat: s + 1 })),
  ).flat();
}
