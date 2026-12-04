import { APIRequestContext, APIResponse } from "@playwright/test";
import { AuthRequest, Booking } from "../models/booking.model";

export enum BookerEndpoint {
  Ping = "/ping",
  Auth = "/auth",
  Bookings = "/booking",
  BookingById = "/booking/{id}",
}

export type AuthOptions = {
  token?: string;
};

function bookingPath(id: number): string {
  return BookerEndpoint.BookingById.replace("{id}", String(id));
}

function authHeaders(options: AuthOptions): Record<string, string> {
  return options.token === undefined ? {} : { Cookie: `token=${options.token}` };
}

export class BookerClient {
  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get(BookerEndpoint.Ping);
  }

  createToken(credentials: AuthRequest): Promise<APIResponse> {
    return this.request.post(BookerEndpoint.Auth, { data: credentials });
  }

  createBooking(body: Booking | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post(BookerEndpoint.Bookings, { data: body });
  }

  getBooking(id: number): Promise<APIResponse> {
    return this.request.get(bookingPath(id));
  }

  getBookingIds(params: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get(BookerEndpoint.Bookings, { params });
  }

  updateBooking(id: number, body: Booking, options: AuthOptions = {}): Promise<APIResponse> {
    return this.request.put(bookingPath(id), { data: body, headers: authHeaders(options) });
  }

  partialUpdateBooking(id: number, body: Partial<Booking>, options: AuthOptions = {}): Promise<APIResponse> {
    return this.request.patch(bookingPath(id), { data: body, headers: authHeaders(options) });
  }

  deleteBooking(id: number, options: AuthOptions = {}): Promise<APIResponse> {
    return this.request.delete(bookingPath(id), { headers: authHeaders(options) });
  }
}
