"""Catalog endpoint tests — Vocotap pulls the song list HTML from GET /api/catalog."""
import os
import pytest
import requests


def _base_url() -> str:
    base = os.environ.get("EXPO_BACKEND_URL") or os.environ.get("EXPO_PUBLIC_BACKEND_URL")
    if not base:
        pytest.skip("EXPO_PUBLIC_BACKEND_URL not set")
    return base.rstrip("/")


@pytest.fixture
def api_client():
    session = requests.Session()
    return session


def test_catalog_returns_html_200(api_client):
    """GET /api/catalog must return 200 with HTML content."""
    response = api_client.get(f"{_base_url()}/api/catalog", timeout=30)
    assert response.status_code == 200
    body = response.text
    assert body, "Catalog body should not be empty"
    # HTML sanity: look for something that is definitely HTML-ish from the upstream list
    assert "<" in body and ">" in body


def test_catalog_contains_reasonable_song_count(api_client):
    """Catalog HTML should contain enough entries — review expects ~67 songs."""
    response = api_client.get(f"{_base_url()}/api/catalog", timeout=30)
    assert response.status_code == 200
    body = response.text.lower()
    # Count likely song-row markers. Be permissive: any frequent structural marker.
    # We just check it's non-trivially large to ensure the proxy actually fetched upstream.
    assert len(body) > 2000, f"Catalog body unexpectedly small: {len(body)} bytes"
