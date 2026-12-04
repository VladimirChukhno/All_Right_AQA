export const env = {
  ui: {
    baseUrl: process.env.UI_BASE_URL ?? "https://www.saucedemo.com",
    username: process.env.SAUCE_USERNAME ?? "standard_user",
    password: process.env.SAUCE_PASSWORD ?? "secret_sauce",
    lockedUsername: process.env.SAUCE_LOCKED_USERNAME ?? "locked_out_user",
  },
  api: {
    baseUrl: process.env.API_BASE_URL ?? "https://restful-booker.herokuapp.com",
    username: process.env.BOOKER_USERNAME ?? "admin",
    password: process.env.BOOKER_PASSWORD ?? "password123",
  },
};
