export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  isBlocked: boolean;
}

export interface Booking {
  id: string;
  roomId: string;
  start: number;
  end: number;
  title: string;
  bookedBy: string;
}

export interface Interval {
  start: number;
  end: number;
}

export type ReasonCode =
  | "AVAILABLE"
  | "INVALID_TIME"
  | "OUT_OF_RANGE"
  | "START_NOT_BEFORE_END"
  | "PAST_TIME"
  | "TOO_LONG"
  | "ROOM_BLOCKED"
  | "OVERLAP";

export type CheckOutcome =
  | { kind: "available"; reasonCode: ReasonCode }
  | { kind: "unavailable"; reason: string; reasonCode: ReasonCode };

export const MINUTES_PER_DAY = 1440;
export const MAX_BOOKING_MINUTES = 120;
