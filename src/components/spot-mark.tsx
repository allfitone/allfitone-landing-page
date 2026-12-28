/** What Spot is doing. The drawing changes with it, never only its colour. */
export type SpotState = "rest" | "thinking" | "speaking";

const arc = "M12 28A20 20 0 0 0 52 28";

/**
 * Spot's mark: a dot and, under it, two hands, the way a spotter stands by a lift.
 *
 * It is the Design System's `AssistantMark`, drawn here because it has to pass from one
 * state to the next: the arc breaks into dots while Spot thinks and closes again when it
 * has something to say. The geometry is that component's; change it there first.
 */
export function SpotMark({ state, className }: { state: SpotState; className: string }) {
  return (
    <svg className={`spot-mark ${className}`} data-state={state} viewBox="8 13 48 41" fill="none" aria-hidden="true" focusable="false">
      <circle className="spot-mark-dot" cx="32" cy="26" r="9" />
      <path className="spot-mark-arc" d={arc} />
      <path className="spot-mark-dots" d={arc} />
    </svg>
  );
}
