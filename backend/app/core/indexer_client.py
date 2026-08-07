import logging
import requests
from requests.adapters import HTTPAdapter
from requests.auth import HTTPBasicAuth
from urllib3.util import Retry
import urllib3

from app.core.config import (
    WAZUH_INDEXER_URL,
    WAZUH_INDEXER_USERNAME,
    WAZUH_INDEXER_PASSWORD,
    VERIFY_SSL,
)

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
logger = logging.getLogger("cybershield.indexer")


class IndexerConnectionError(RuntimeError):
    """Raised when Wazuh Indexer fails to connect or responds with server error."""
    pass


class IndexerTimeoutError(IndexerConnectionError):
    """Raised when an OpenSearch query times out."""
    pass


class IndexerAuthError(IndexerConnectionError):
    """Raised when authentication credentials fail."""
    pass


class IndexerClient:
    def __init__(self):
        self.session = requests.Session()
        retries = Retry(
            total=1,
            backoff_factor=0.5,
            status_forcelist=[502, 503, 504],
            allowed_methods=["GET", "POST", "HEAD"],
        )
        adapter = HTTPAdapter(max_retries=retries, pool_connections=10, pool_maxsize=20)
        self.session.mount("http://", adapter)
        self.session.mount("https://", adapter)

    def _auth(self):
        if not WAZUH_INDEXER_USERNAME or not WAZUH_INDEXER_PASSWORD:
            raise IndexerAuthError("Wazuh Indexer credentials are not configured.")
        return HTTPBasicAuth(WAZUH_INDEXER_USERNAME, WAZUH_INDEXER_PASSWORD)

    def search(self, index_pattern: str, query_body: dict, timeout: tuple = (5, 35)) -> dict:
        """Execute a POST _search query against OpenSearch with 35s read timeout."""
        url = f"{WAZUH_INDEXER_URL.rstrip('/')}/{index_pattern}/_search"
        try:
            response = self.session.post(
                url,
                json=query_body,
                auth=self._auth(),
                verify=VERIFY_SSL,
                timeout=timeout,
            )
            if response.status_code in (401, 403):
                raise IndexerAuthError(f"Indexer authentication failed (HTTP {response.status_code}).")
            if response.status_code == 404:
                return {"hits": {"total": 0, "hits": []}, "note": "Index or document not found"}
            response.raise_for_status()
            return response.json()
        except requests.exceptions.Timeout as exc:
            raise IndexerTimeoutError(f"Wazuh Indexer request timed out: {exc}") from exc
        except requests.exceptions.ConnectionError as exc:
            raise IndexerConnectionError(f"Failed to connect to Wazuh Indexer at {WAZUH_INDEXER_URL}: {exc}") from exc
        except requests.exceptions.RequestException as exc:
            raise IndexerConnectionError(f"Wazuh Indexer search failed: {exc}") from exc

    def get_document(self, index_pattern: str, doc_id: str, timeout: tuple = (5, 15)) -> dict | None:
        """Fetch single document by ID using GET or fallback to search."""
        url = f"{WAZUH_INDEXER_URL.rstrip('/')}/{index_pattern}/_doc/{doc_id}"
        try:
            response = self.session.get(
                url,
                auth=self._auth(),
                verify=VERIFY_SSL,
                timeout=timeout,
            )
            if response.status_code == 200:
                return response.json()
        except Exception:
            pass

        # Fallback to search query for _id
        search_query = {"query": {"term": {"_id": doc_id}}, "size": 1}
        res = self.search(index_pattern, search_query, timeout=timeout)
        hits = res.get("hits", {}).get("hits", [])
        if hits:
            return hits[0]
        return None

    def check_index_exists(self, index_pattern: str, timeout: tuple = (3, 5)) -> bool:
        """Check if an index or wildcard pattern exists."""
        url = f"{WAZUH_INDEXER_URL.rstrip('/')}/{index_pattern}"
        try:
            response = self.session.head(
                url,
                auth=self._auth(),
                verify=VERIFY_SSL,
                timeout=timeout,
            )
            return response.status_code == 200
        except Exception:
            return False

    def ping(self, timeout: tuple = (3, 5)) -> dict:
        """Test cluster health and connectivity."""
        url = f"{WAZUH_INDEXER_URL.rstrip('/')}/_cluster/health"
        try:
            response = self.session.get(
                url,
                auth=self._auth(),
                verify=VERIFY_SSL,
                timeout=timeout,
            )
            if response.status_code == 200:
                data = response.json()
                return {"status": "ok", "cluster_name": data.get("cluster_name"), "health": data.get("status")}
            return {"status": "error", "code": response.status_code}
        except Exception as exc:
            return {"status": "error", "message": str(exc)}


indexer_client = IndexerClient()
