import logging
from typing import Type

from app.services.providers.base_provider import BaseJobProvider

logger = logging.getLogger(__name__)


class ProviderRegistryError(Exception):
    pass


class ProviderNotFoundError(ProviderRegistryError):
    pass


class ProviderAlreadyRegisteredError(ProviderRegistryError):
    pass


class ProviderRegistry:
    """Central registry for job providers.

    Providers register themselves (or are registered externally) under a
    unique name, allowing orchestration services to discover and instantiate
    enabled providers without depending on their concrete classes directly.
    """

    def __init__(self) -> None:
        self._providers: dict[str, Type[BaseJobProvider]] = {}
        self._enabled_providers: set[str] = set()

    def register(
        self,
        name: str,
        provider_class: Type[BaseJobProvider],
        enabled: bool = True,
    ) -> None:
        """Register a provider class under a unique name.

        Args:
            name: Unique identifier for the provider (e.g. "linkedin").
            provider_class: The provider class implementing BaseJobProvider.
            enabled: Whether the provider should be active by default.

        Raises:
            ProviderAlreadyRegisteredError: If a provider is already
                registered under this name.
        """
        normalized_name = name.strip().lower()

        if normalized_name in self._providers:
            raise ProviderAlreadyRegisteredError(
                f"Provider already registered: {normalized_name}"
            )

        self._providers[normalized_name] = provider_class

        if enabled:
            self._enabled_providers.add(normalized_name)

        logger.info(
            "Registered provider: %s (enabled=%s)", normalized_name, enabled
        )

    def unregister(self, name: str) -> None:
        """Remove a provider from the registry."""
        normalized_name = name.strip().lower()
        self._providers.pop(normalized_name, None)
        self._enabled_providers.discard(normalized_name)
        logger.info("Unregistered provider: %s", normalized_name)

    def enable(self, name: str) -> None:
        """Enable a registered provider by name.

        Raises:
            ProviderNotFoundError: If the provider is not registered.
        """
        normalized_name = self._resolve_name(name)
        self._enabled_providers.add(normalized_name)
        logger.info("Enabled provider: %s", normalized_name)

    def disable(self, name: str) -> None:
        """Disable a registered provider by name.

        Raises:
            ProviderNotFoundError: If the provider is not registered.
        """
        normalized_name = self._resolve_name(name)
        self._enabled_providers.discard(normalized_name)
        logger.info("Disabled provider: %s", normalized_name)

    def get_provider_class(self, name: str) -> Type[BaseJobProvider]:
        """Return the provider class registered under the given name.

        Raises:
            ProviderNotFoundError: If the provider is not registered.
        """
        normalized_name = self._resolve_name(name)
        return self._providers[normalized_name]

    def instantiate(self, name: str) -> BaseJobProvider:
        """Instantiate the provider registered under the given name.

        Raises:
            ProviderNotFoundError: If the provider is not registered.
        """
        provider_class = self.get_provider_class(name)
        return provider_class()

    def get_enabled_providers(self) -> list[BaseJobProvider]:
        """Instantiate and return every currently enabled provider."""
        instances: list[BaseJobProvider] = []

        for name in sorted(self._enabled_providers):
            try:
                instances.append(self.instantiate(name))
            except Exception as exc:
                logger.error("Failed to instantiate provider %s: %s", name, exc)

        return instances

    def list_registered_providers(self) -> list[str]:
        """Return the names of all registered providers."""
        return sorted(self._providers.keys())

    def list_enabled_providers(self) -> list[str]:
        """Return the names of all currently enabled providers."""
        return sorted(self._enabled_providers)

    def is_registered(self, name: str) -> bool:
        """Return True if a provider is registered under the given name."""
        return name.strip().lower() in self._providers

    def is_enabled(self, name: str) -> bool:
        """Return True if a provider is registered and currently enabled."""
        return name.strip().lower() in self._enabled_providers

    def _resolve_name(self, name: str) -> str:
        normalized_name = name.strip().lower()

        if normalized_name not in self._providers:
            logger.error("Provider not found: %s", normalized_name)
            raise ProviderNotFoundError(f"Provider not found: {normalized_name}")

        return normalized_name


provider_registry = ProviderRegistry()

try:
    from app.services.providers.linkedin_provider import LinkedInProvider
    from app.services.providers.naukri_provider import NaukriProvider

    provider_registry.register("linkedin", LinkedInProvider, enabled=True)
    provider_registry.register("naukri", NaukriProvider, enabled=True)
except Exception as _exc:
    logger.warning("Failed to auto-register default providers: %s", _exc)
