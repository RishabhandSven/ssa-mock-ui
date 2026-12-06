import os
from abc import ABC, abstractmethod
from typing import Any


class LLMProvider(ABC):
    """Abstract LLMProvider swappable between local Groq and GCP default Gemini."""

    @abstractmethod
    async def generate(self, prompt: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        raise NotImplementedError


class GroqLLMProvider(LLMProvider):
    def __init__(self) -> None:
        self.api_key = os.getenv("GROQ_API_KEY", "")
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    async def generate(self, prompt: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        return {
            "provider": "groq",
            "model": self.model,
            "configured": bool(self.api_key),
            "reply": f"[Groq:{self.model}] Processed prompt ({len(prompt)} chars).",
        }


class GeminiLLMProvider(LLMProvider):
    def __init__(self) -> None:
        self.model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    async def generate(self, prompt: str, context: dict[str, Any] | None = None) -> dict[str, Any]:
        return {
            "provider": "gemini-gcp",
            "model": self.model,
            "configured": True,
            "reply": f"[Gemini:{self.model}] Processed prompt ({len(prompt)} chars).",
        }


def get_llm_provider() -> LLMProvider:
    env = os.getenv("LLM_ENV", "local").lower()
    if env == "gcp":
        return GeminiLLMProvider()
    return GroqLLMProvider()
