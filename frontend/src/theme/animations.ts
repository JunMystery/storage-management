export const transitions = {
  fast: 'transition-all duration-150 ease-out',
  default: 'transition-all duration-200 ease-out',
  spring: 'transition-all duration-250 ease-spring-snappy',
} as const;

export const animations = {
  viewFade: 'animate-view-fade',
  modalPop: 'animate-modal-pop',
  fadeIn: 'animate-fade-in',
  ledPulse: 'animate-led-pulse',
  glowPulse: 'animate-glow-pulse',
  hoverLift: 'hover:-translate-y-0.5 transform-gpu',
} as const;
