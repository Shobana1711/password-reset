# 🔐 Password Reset Flow – Full Stack Web Application

A secure, responsive **Password Reset / Forgot Password application** built using **React.js, Bootstrap, Node.js, Express.js, and MongoDB**. The application allows users to reset their password through email verification using a unique, randomly generated reset token with an expiration time.

The project follows a structured password reset workflow to verify users, generate reset tokens, send reset emails, validate tokens, and securely update passwords in the database.

---

## 📌 Project Overview

The Password Reset Flow provides a secure mechanism for users who have forgotten their passwords to regain access to their accounts.

Instead of directly changing the password, the application verifies the user's email address and sends a unique password reset link. The user can reset their password only if the provided reset token is valid and has not expired.

### Main Objectives

- Build a responsive Forgot Password UI.
- Verify whether the email address exists in the database.
- Generate a unique random password reset token.
- Send the reset link to the registered email address.
- Store the reset token securely in the database.
- Validate the reset token when the user opens the link.
- Allow users to enter and confirm a new password.
- Update the password securely in the database.
- Clear the reset token after a successful password change.
- Reject invalid, expired, or already-used reset links.

---

## ✨ Features

### 🔹 Forgot Password

- Users can enter their registered email address.
- Validates email input.
- Checks whether the user exists in the database.
- Displays appropriate feedback for the request.

### 🔹 Email Verification

- Generates a cryptographically secure random reset token.
- Sends a reset link to the user's registered email.
- The link contains the unique reset token.
- Token is associated with the corresponding user in the database.

### 🔹 Password Reset

- Validates the reset token.
- Checks whether the reset link has expired.
- Allows users to enter a new password.
- Includes password and confirm password validation.
- Updates the password in the database after successful verification.

### 🔹 Token Expiration

- Reset tokens are valid only for a limited period.
- Expired tokens cannot be used to reset passwords.
- Displays an appropriate message when the link expires.

### 🔹 Security

- Passwords are hashed before storing in the database.
- Reset tokens are randomly generated.
- Reset tokens are cleared after successful use.
- Invalid and expired tokens are rejected.
- Password reset tokens cannot be reused.

### 🔹 Responsive UI

- Built using React.js and Bootstrap.
- Responsive layout for desktop, tablet, and mobile devices.
- User-friendly form validation and error messages.

---

## 🔄 Password Reset Workflow

### Step 1: Enter Email

The user opens the Forgot Password page and enters their registered email address.

### Step 2: Verify User

The backend checks whether the email address exists in the database.

- If the user does not exist, the request is rejected.
- If the user exists, the password reset process continues.

### Step 3: Generate Reset Token

A unique, random reset token is generated for the user.

### Step 4: Save Token

The reset token and its expiration time are stored in the database.

### Step 5: Send Reset Email

An email is sent to the registered email address containing the password reset link.

### Step 6: Open Reset Link

The user clicks the link received in the email and opens the password reset page.

### Step 7: Validate Token

The backend verifies whether the reset token exists and is still valid.

- If the token is valid, the reset password form is displayed.
- If the token is invalid or expired, an error message is displayed.

### Step 8: Enter New Password

The user enters and confirms their new password.

### Step 9: Update Password

The backend validates the password, hashes it, and updates the user's password in the database.

### Step 10: Clear Reset Token

After successful password reset, the reset token and expiration details are removed from the database to prevent reuse.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Bootstrap | Responsive UI styling |
| Node.js | Backend JavaScript runtime |
| Express.js | REST API and routing |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| Nodemailer | Sending password reset emails |
| bcrypt | Password hashing |
| crypto | Secure random token generation |
| Axios | Frontend API communication |
| React Router | Frontend navigation |
| dotenv | Environment variable management |

---

## 🔌 API Endpoints

The following endpoints represent the password reset functionality.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/forgot-password` | Request a password reset link |
| GET | `/api/auth/verify-reset-token/:token` | Verify reset token validity |
| POST | `/api/auth/reset-password/:token` | Update password using valid token |
---

## 🗄️ Database Schema

The user collection stores account information and password reset details.

### User Model – Example Fields

| Field | Type | Description |
|---|---|---|
| name | String | User name |
| email | String | Registered email address |
| password | String | Hashed user password |
| resetToken | String | Password reset token |
| resetTokenExpiry | Date | Token expiration time |
| createdAt | Date | Account creation time |
| updatedAt | Date | Last updated time |

## 📧 Email Functionality

The application uses email to deliver password reset links.

### Email Contents

- Password reset notification.
- Unique reset link.
- Expiration notice.
- Instructions for completing the password reset.

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### Configure Environment Variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173

EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password

RESET_TOKEN_EXPIRY_MINUTES=15
```

> Do not upload your `.env` file, database credentials, email passwords, or secrets to GitHub.

### Start the Backend Server

```bash
npm run dev
```

If the project does not have a development script:

```bash
node server.js
```

## 🔒 Security Considerations

- Passwords must be hashed using bcrypt before saving.
- Reset tokens should be generated using cryptographically secure randomness.
- Reset tokens should have an expiration time.
- Reset tokens should be cleared after successful password reset.
- Password reset links should be sent only to the registered email address.
- Validate user input on both frontend and backend.
- Never expose database credentials or secret keys in GitHub.
- Avoid logging reset tokens or passwords.
- Use HTTPS in production.
- Consider storing only a hashed reset token in the database.
- Use generic responses for password reset requests to prevent email enumeration.
- Rate-limit password reset requests to prevent abuse.

---

## 📱 Responsive Design

The application is designed to provide a consistent user experience across different screen sizes.

- Desktop
- Laptop
- Tablet
- Mobile

Bootstrap is used for responsive layouts, spacing, form controls, and UI components.

---

## 🚀 Future Improvements

- Password strength indicator.
- Show/hide password toggle.
- Resend reset email functionality.
- Rate limiting and CAPTCHA.
- Reset token stored as a hash.
- Email templates with improved design.
- Account notification after password change.
- Password history to prevent reuse.
- Automated unit and integration tests.
- Production deployment with HTTPS.
