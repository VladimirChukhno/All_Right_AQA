import { CustomerInfo } from "../pages/checkout-information.page";

export const Products = {
  backpack: { name: "Sauce Labs Backpack", price: 29.99 },
  bikeLight: { name: "Sauce Labs Bike Light", price: 9.99 },
  boltTShirt: { name: "Sauce Labs Bolt T-Shirt", price: 15.99 },
  fleeceJacket: { name: "Sauce Labs Fleece Jacket", price: 49.99 },
  onesie: { name: "Sauce Labs Onesie", price: 7.99 },
  redTShirt: { name: "Test.allTheThings() T-Shirt (Red)", price: 15.99 },
} as const;

export const CATALOG_SIZE = Object.keys(Products).length;

export const TAX_RATE = 0.08;

export const LoginErrors = {
  usernameRequired: "Epic sadface: Username is required",
  passwordRequired: "Epic sadface: Password is required",
  lockedOut: "Epic sadface: Sorry, this user has been locked out.",
  wrongCredentials: "Epic sadface: Username and password do not match any user in this service",
  inventoryNotLoggedIn: "Epic sadface: You can only access '/inventory.html' when you are logged in.",
} as const;

export const CheckoutErrors = {
  firstNameRequired: "Error: First Name is required",
  lastNameRequired: "Error: Last Name is required",
  postalCodeRequired: "Error: Postal Code is required",
} as const;

export const PageTitles = {
  inventory: "Products",
  cart: "Your Cart",
  checkoutInformation: "Checkout: Your Information",
  checkoutOverview: "Checkout: Overview",
  checkoutComplete: "Checkout: Complete!",
} as const;

export const CHECKOUT_COMPLETE_HEADER = "Thank you for your order!";

export function buildCustomer(overrides: Partial<CustomerInfo> = {}): CustomerInfo {
  const suffix = Date.now().toString().slice(-6);
  return {
    firstName: `John${suffix}`,
    lastName: `Doe${suffix}`,
    postalCode: "01001",
    ...overrides,
  };
}
