import { test as base, expect } from "@playwright/test";
import { env } from "../../config/env";
import { BookerClient } from "../clients/booker.client";
import { buildBooking } from "../builders/booking.builder";
import { AuthResponse, Booking, CreateBookingResponse } from "../models/booking.model";

type CreatedBooking = {
  id: number;
  body: Booking;
};

type ApiFixtures = {
  booker: BookerClient;
  token: string;
  createdBooking: CreatedBooking;
  trackBookingForCleanup: (id: number) => void;
};

export const test = base.extend<ApiFixtures>({
  booker: async ({ request }, use) => {
    await use(new BookerClient(request));
  },

  token: async ({ booker }, use) => {
    const response = await booker.createToken({ username: env.api.username, password: env.api.password });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as AuthResponse;
    expect(body.token, "auth token").toBeTruthy();
    await use(body.token as string);
  },

  trackBookingForCleanup: async ({ booker, token }, use) => {
    const ids: number[] = [];
    await use((id: number) => {
      ids.push(id);
    });
    for (const id of ids) {
      await booker.deleteBooking(id, { token });
    }
  },

  createdBooking: async ({ booker, trackBookingForCleanup }, use) => {
    const body = buildBooking();
    const response = await booker.createBooking(body);
    expect(response.status()).toBe(200);
    const created = (await response.json()) as CreateBookingResponse;
    trackBookingForCleanup(created.bookingid);
    await use({ id: created.bookingid, body });
  },
});

export { expect };
