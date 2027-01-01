"""Shared fixtures: ensures EXPO_PUBLIC_BACKEND_URL is loaded from frontend/.env for preview-URL testing."""
import os
from dotenv import load_dotenv

load_dotenv('/app/frontend/.env')
