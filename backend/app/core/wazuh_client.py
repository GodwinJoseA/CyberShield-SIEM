import requests
import urllib3

from app.core.config import (
    WAZUH_URL,
    WAZUH_USERNAME,
    WAZUH_PASSWORD,
    VERIFY_SSL
)

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)


def get_token():
    response = requests.get(
        f"{WAZUH_URL}/security/user/authenticate?raw=true",
        auth=(WAZUH_USERNAME, WAZUH_PASSWORD),
        verify=VERIFY_SSL
    )

    response.raise_for_status()

    return response.text