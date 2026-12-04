import { test, expect } from "../../src/api/fixtures/api.fixture";
import { env } from "../../src/config/env";
import { buildBooking, buildUpdatedBooking, isoDate } from "../../src/api/builders/booking.builder";
import { AuthResponse, Booking, CreateBookingResponse } from "../../src/api/models/booking.model";

test.describe("Booking negative cases", () => {
  test("[TC-BKN-001] Negative - auth with wrong password returns no token", { tag: ["@smoke", "@api"] }, async ({ booker }) => {
    await test.step("Request token with wrong password", async () => {
      const response = await booker.createToken({ username: env.api.username, password: "wrong-password" });
      const body = (await response.json()) as AuthResponse;
      expect(body).toEqual({ reason: "Bad credentials" });
      expect(body.token).toBeUndefined();
    });
  });

  test("[TC-BKN-002] Negative - update without token is forbidden and booking is unchanged", { tag: ["@regression", "@api"] }, async ({ booker, createdBooking }) => {
    await test.step("Send PUT without token", async () => {
      const response = await booker.updateBooking(createdBooking.id, buildUpdatedBooking(createdBooking.body));
      expect(response.status()).toBe(403);
      expect(await response.text()).toBe("Forbidden");
    });

    await test.step("Verify booking was not changed", async () => {
      const response = await booker.getBooking(createdBooking.id);
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual(createdBooking.body);
    });
  });

  test("[TC-BKN-003] Negative - delete with invalid token is forbidden and booking still exists", { tag: ["@regression", "@api"] }, async ({ booker, createdBooking }) => {
    await test.step("Send DELETE with invalid token", async () => {
      const response = await booker.deleteBooking(createdBooking.id, { token: "invalid-token" });
      expect(response.status()).toBe(403);
      expect(await response.text()).toBe("Forbidden");
    });

    await test.step("Verify booking still exists", async () => {
      const response = await booker.getBooking(createdBooking.id);
      expect(response.status()).toBe(200);
      expect((await response.json()) as Booking).toEqual(createdBooking.body);
    });
  });

  test("[TC-BKN-004] Negative - auth with wrong password responds with 401", { tag: ["@regression", "@api", "@known-bug"] }, async ({ booker }) => {
    test.fail(true, "BUG-API-01: /auth returns 200 OK for bad credentials");

    await test.step("Request token with wrong password and verify status", async () => {
      const response = await booker.createToken({ username: env.api.username, password: "wrong-password" });
      expect(response.status()).toBe(401);
    });
  });

  test("[TC-BKN-005] Negative - create booking without required fields responds with 400", { tag: ["@regression", "@api", "@known-bug"] }, async ({ booker }) => {
    test.fail(true, "BUG-API-02: missing required fields cause 500 Internal Server Error");
    const { lastname, bookingdates, ...incomplete } = buildBooking();

    await test.step("Send POST without lastname and bookingdates", async () => {
      const response = await booker.createBooking(incomplete);
      expect(response.status()).toBe(400);
    });
  });

  test("[TC-BKN-006] Negative - create booking with checkout before checkin is rejected", { tag: ["@regression", "@api", "@known-bug"] }, async ({ booker, trackBookingForCleanup }) => {
    test.fail(true, "BUG-API-03: booking with checkout earlier than checkin is accepted");
    const booking = buildBooking({ bookingdates: { checkin: isoDate(10), checkout: isoDate(5) } });

    await test.step("Send POST with checkout earlier than checkin", async () => {
      const response = await booker.createBooking(booking);
      if (response.ok()) {
        trackBookingForCleanup(((await response.json()) as CreateBookingResponse).bookingid);
      }
      expect(response.status()).toBe(400);
    });
  });
});
