export type SpotState = "Libre" | "Occupée" | "Hors ligne";

export type ParkingSpot = {
  id: string;
  state: SpotState;
  distance: string;
};
