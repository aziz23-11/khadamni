import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

SMTP_HOST = os.getenv("SMTP_HOST")
SMTP_PORT = int(os.getenv("SMTP_PORT", "465"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
SMTP_FROM_EMAIL = os.getenv("SMTP_FROM_EMAIL", SMTP_USERNAME)

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

_SMTP_CONFIGURED = all([SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD])


def send_email(to_email: str, subject: str, html_body: str) -> None:
    """
    Sends an email if SMTP is configured in .env. If not (e.g. during local
    dev/demo, before real credentials are set up), prints the email content
    to the console instead so the feature is still fully testable — the
    reset/verification link just needs to be copied from the terminal.
    Never raises: a failed email should not break the calling request.
    """
    if not _SMTP_CONFIGURED:
        print("=" * 70)
        print(f"[email_utils] SMTP not configured — printing email instead of sending.")
        print(f"To: {to_email}")
        print(f"Subject: {subject}")
        print(html_body)
        print("=" * 70)
        return

    try:
        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = SMTP_FROM_EMAIL
        message["To"] = to_email
        message.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT) as server:
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
            server.sendmail(SMTP_FROM_EMAIL, to_email, message.as_string())
        print(f"[email_utils] Sent '{subject}' to {to_email}")
    except Exception as e:
        # Best-effort: log it, but don't let an email failure break signup /
        # password-reset requests.
        print(f"[email_utils] Failed to send email to {to_email}: {e}")


def send_verification_email(to_email: str, name: str, token: str) -> None:
    link = f"{FRONTEND_URL}/?view=verify-email&token={token}"
    html = f"""
    <p>Hi {name},</p>
    <p>Welcome to KHADAMNI! Please confirm your email address by clicking the link below:</p>
    <p><a href="{link}">Verify my email</a></p>
    <p>This link expires in 24 hours. If you didn't create this account, you can ignore this email.</p>
    """
    send_email(to_email, "Verify your KHADAMNI account", html)


def send_password_reset_email(to_email: str, name: str, token: str) -> None:
    link = f"{FRONTEND_URL}/?view=reset-password&token={token}"
    html = f"""
    <p>Hi {name},</p>
    <p>We received a request to reset your KHADAMNI password. Click the link below to choose a new one:</p>
    <p><a href="{link}">Reset my password</a></p>
    <p>This link expires in 30 minutes. If you didn't request this, you can safely ignore this email.</p>
    """
    send_email(to_email, "Reset your KHADAMNI password", html)
