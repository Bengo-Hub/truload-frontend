/**
 * Stations a weighing may be recorded at. Headquarters is an office, so it is left out unless it is
 * the only station there is. Same rule as HqWeighingGuard on the backend.
 */
export function weighableStations<T extends { isHq?: boolean }>(stations: T[]): T[] {
  const field = stations.filter((s) => !s.isHq);
  return field.length ? field : stations;
}
