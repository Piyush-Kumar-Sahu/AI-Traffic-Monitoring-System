import smtplib
from email.mime.text import MIMEText
import os


def send_contact_email(name, email, message):

    sender = os.getenv("MAIL_USERNAME")
    password = os.getenv("MAIL_PASSWORD")

    if not sender or not password:
        raise ValueError("Email credentials not set")

    receiver = sender  

    subject = "New Contact Message (AI Traffic System)"

    body = f"""
New Message Received:

Name: {name}
Email: {email}

Message:
{message}
"""

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = receiver

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()
        server.login(sender, password)
        server.send_message(msg)
        server.quit()
        print("Email sent successfully")

    except Exception as e:
        print("Email error:", e)
        raise