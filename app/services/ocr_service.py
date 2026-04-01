import cv2
import easyocr
import numpy as np
import re

reader = easyocr.Reader(['en'])

def read_number_plate(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray,(5,5),0)

    thresh = cv2.adaptiveThreshold(
        blur,255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY_INV,
        11,2
    )

    results = reader.readtext(thresh)

    best_text = ""
    best_prob = 0

    for (_, text, prob) in results:
        if prob > best_prob and len(text) >= 6:
            best_text = text
            best_prob = prob

    best_text = re.sub(r'[^A-Z0-9]', '', best_text.upper())

    return best_text