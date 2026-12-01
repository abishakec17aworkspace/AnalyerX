
import os
import time
from dotenv import load_dotenv
from google import genai

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

MODELS = [
    "gemini-4-neon",
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite"
]

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing!")

client = genai.Client(api_key=API_KEY)


def test_model(model):

    for attempt in range(3):

        try:
            print(f"\nTesting model: {model}")

            response = client.models.generate_content(
                model=model,
                contents="Explain data analytics in three sentences."
            )

            if response.text:
                print("\nSUCCESS!")
                print("Connected model:", model)
                print("\nGemini Response:")
                print(response.text)
                return True

            print("Empty response received.")

        except Exception as error:

            print(f"Attempt {attempt + 1} failed: {error}")

            if attempt < 2:
                wait_time = 2 ** (attempt + 1)
                print(f"Retrying in {wait_time} seconds...")
                time.sleep(wait_time)

    return False


try:

    connected = False

    for model in MODELS:

        if test_model(model):
            connected = True
            break

        print(f"\nSwitching from {model}...")

    if not connected:
        print("\nAll Gemini models failed.")
        print("Please check model availability and API quota.")

finally:
    client.close()
