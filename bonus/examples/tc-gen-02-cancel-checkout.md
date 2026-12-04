ID: TC-GEN-002
Title: Cancel on the checkout overview keeps the cart

Preconditions: user standard_user is logged in.

Steps:
1. Add "Sauce Labs Bolt T-Shirt" to the cart.
2. Open the cart and click Checkout.
3. Fill First Name "Anna", Last Name "Smith", Postal Code "79000" and click Continue.
4. On the overview page click Cancel.

Expected result:
- User is returned to the Products page (/inventory.html).
- Cart badge still shows 1.
- The cart contains "Sauce Labs Bolt T-Shirt".
