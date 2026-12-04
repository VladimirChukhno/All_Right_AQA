ID: TC-GEN-003
Title: Logout ends the session

Preconditions: user standard_user is logged in.

Steps:
1. Open the side menu and click Logout.
2. Open /inventory.html directly.

Expected result:
- After logout the login page is shown with the Login button.
- Opening /inventory.html shows the error "Epic sadface: You can only access '/inventory.html' when you are logged in."
