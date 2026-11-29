# Demo mobile OTP sign-in

- Add a public `/auth` page with Sign in and Create account tabs.
- Default to mobile OTP demo: Indian 10-digit number, name for new accounts, a visible demo code, six-digit OTP input, resend/change-number controls, and clear demo-only messaging.
- Keep email/password sign-up, sign-in and reset available; retain Google and Lovable sign-in buttons.
- Store demo sessions and profile details locally, clearly separate from real cloud accounts; keep existing cloud sync unchanged for email/social users.
- Add a session-aware header account/sign-in control and a small account page with sign-out.
- Add focused validation/session tests and route metadata, then run tests and verify mobile OTP sign-up, sign-out and sign-in in the preview.

## Technical notes
- Demo OTP is intentionally fixed and shown on screen; it sends no SMS and is not production phone verification.
- Demo users use local browser storage only; no anonymous backend accounts or auth auto-confirmation changes.
- Existing email/social users continue through Lovable Cloud Auth and saved profiles/orders.
