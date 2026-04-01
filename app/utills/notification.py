import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import os
from datetime import datetime

def send_email(to_email, subject, body):

    sender = os.getenv("MAIL_USERNAME")
    password = os.getenv("MAIL_PASSWORD")

    msg = MIMEMultipart()
    msg["From"] = sender
    msg["To"] = to_email
    msg["Subject"] = subject

    msg.attach(MIMEText(body, "plain"))

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(sender, password)
        server.send_message(msg)


def send_police_alert(police_email, location, vehicle_number, severity):

    subject = "URGENT: Road Accident Detected  Immediate Assistance Required"

    body = f"""
Dear Traffic Control Department,

An accident has been detected by the AI Traffic Monitoring System.

Accident Details:
-------------------------
Location: {location}
Time: {datetime.now()}
Vehicle Number: {vehicle_number}
Severity Level: {severity}

Immediate emergency response is recommended.

Regards,
AI Traffic Monitoring System
"""

    send_email(police_email, subject, body)


def send_owner_notification(owner_email, location, vehicle_number, fine):

    subject = "Important: Traffic Incident Involving Your Vehicle"

    body = f"""
Dear Vehicle Owner,

This is to inform you that your vehicle was involved in a traffic incident.

Incident Details:
-------------------------
Location: {location}
Time: {datetime.now()}
Vehicle Number: {vehicle_number}
Fine Amount: ₹{fine}

If this was an accident, authorities have already been informed.

Please log into the portal for more details.

Regards,
AI Traffic Monitoring System
"""

    send_email(owner_email, subject, body)

def send_report_message(user_email, report_path, stats):

    subject = "Your report is Ready you see here"

    body = f"""
    Dear User of AI Traffic Monitoring System,

This is to inform you that Your final video report which you upload for analysis is ready.

Incident Details:
-------------------------
Location: {report_path}
Time: {datetime.now()}

📊 Summary:
-------------------------
Total Vehicles: {stats['vehicles']}
Total Violations: {stats['violations']}
Total Accidents: {stats['accidents']}

Please login to download your report.

Regards,  
AI Traffic Monitoring System
""" 
    send_email(user_email, subject, body)
