import { Booking } from "../models/booking.model";

export function isoDate(daysFromToday: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  const suffix = uniqueSuffix();
  return {
    firstname: `Aqa${suffix}`,
    lastname: "Tester",
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: isoDate(7), checkout: isoDate(10) },
    additionalneeds: "Breakfast",
    ...overrides,
  };
}

export function buildUpdatedBooking(original: Booking): Booking {
  return {
    firstname: `${original.firstname}Upd`,
    lastname: "Updated",
    totalprice: original.totalprice + 50,
    depositpaid: !original.depositpaid,
    bookingdates: { checkin: isoDate(14), checkout: isoDate(21) },
    additionalneeds: "Late checkout",
  };
}
