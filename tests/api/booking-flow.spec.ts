import { test, expect } from "../../src/api/fixtures/api.fixture";
import { env } from "../../src/config/env";
import { buildBooking, buildUpdatedBooking } from "../../src/api/builders/booking.builder";
import { AuthResponse, Booking, CreateBookingResponse } from "../../src/api/models/booking.model";

test.describe("Booking lifecycle", () => {
  test("[TC-BKG-001] Positive - auth, create, update, delete and verify booking is gone", { tag: ["@smoke", "@api"] }, async ({ booker, trackBookingForCleanup }) => {
    const booking = buildBooking();
    const updated = buildUpdatedBooking(booking);
    let token = "";
    let bookingId = 0;

    await test.step("Create auth token", async () => {
      const response = await booker.createToken({ username: env.api.username, password: env.api.password });
      expect(response.status()).toBe(200);
      const body = (await response.json()) as AuthResponse;
      expect(body.token).toMatch(/^[a-z0-9]+$/);
      token = body.token as string;
    });

    await test.step("Create booking", async () => {
      const response = await booker.createBooking(booking);
      expect(response.status()).toBe(200);
      const body = (await response.json()) as CreateBookingResponse;
      expect(body.bookingid).toBeGreaterThan(0);
      expect(body.booking).toEqual(booking);
      bookingId = body.bookingid;
      trackBookingForCleanup(bookingId);
    });

    await test.step("Verify created booking via GET", async () => {
      const response = await booker.getBooking(bookingId);
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual(booking);
    });

    await test.step("Verify booking is found by firstname filter", async () => {
      const response = await booker.getBookingIds({ firstname: booking.firstname });
      expect(response.status()).toBe(200);
      expect(await response.json()).toContainEqual({ bookingid: bookingId });
    });

    await test.step("Update booking with PUT", async () => {
      const response = await booker.updateBooking(bookingId, updated, { token });
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual(updated);
    });

    await test.step("Verify updated booking via GET", async () => {
      const response = await booker.getBooking(bookingId);
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual(updated);
    });

    await test.step("Delete booking", async () => {
      const response = await booker.deleteBooking(bookingId, { token });
      expect(response.status()).toBe(201);
      expect(await response.text()).toBe("Created");
    });

    await test.step("Verify booking no longer exists", async () => {
      const response = await booker.getBooking(bookingId);
      expect(response.status()).toBe(404);
      expect(await response.text()).toBe("Not Found");
    });

    await test.step("Verify booking is not returned by firstname filter", async () => {
      const response = await booker.getBookingIds({ firstname: booking.firstname });
      expect(response.status()).toBe(200);
      expect(await response.json()).not.toContainEqual({ bookingid: bookingId });
    });
  });

  test("[TC-BKG-002] Positive - partial update with PATCH changes only sent fields", { tag: ["@regression", "@api"] }, async ({ booker, token, createdBooking }) => {
    const patch = { totalprice: createdBooking.body.totalprice + 1, additionalneeds: "Dinner" };

    await test.step("Send PATCH with two fields", async () => {
      const response = await booker.partialUpdateBooking(createdBooking.id, patch, { token });
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual({ ...createdBooking.body, ...patch });
    });

    await test.step("Verify other fields stay unchanged via GET", async () => {
      const response = await booker.getBooking(createdBooking.id);
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual({ ...createdBooking.body, ...patch });
    });
  });
});
