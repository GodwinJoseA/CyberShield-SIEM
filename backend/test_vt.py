import os
import requests
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("VIRUSTOTAL_API_KEY")

print("Loaded key:", repr(api_key))

headers = {
    "x-apikey": api_key
}

response = requests.get(
    "https://www.virustotal.com/api/v3/ip_addresses/8.8.8.8",
    headers=headers,
)

print("Status:", response.status_code)
print(response.text)