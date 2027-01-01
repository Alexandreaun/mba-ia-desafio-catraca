/** Injected so "in the future" rules are testable without waiting for time to pass. */
export interface ClockGateway {
  now(): Date;
}
