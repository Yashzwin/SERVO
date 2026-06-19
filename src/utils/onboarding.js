// Global onboarding trigger — decoupled from App to avoid circular imports
let _openOnboarding = null;

export function openOnboarding(route) {
  _openOnboarding?.(route);
}

export function registerOnboardingTrigger(fn) {
  _openOnboarding = fn;
}

export function unregisterOnboardingTrigger() {
  _openOnboarding = null;
}
