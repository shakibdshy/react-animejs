/**
 * Timer-specific types for useAnimeTimer hook
 */

import type { RefObject } from "react";
import type {
  AnimationCallbacks,
  AnimationState,
  PlaybackControls,
  PlaybackSettings,
} from "./common";

// =============================================================================
// Timer Options
// =============================================================================

/**
 * Options for useAnimeTimer hook
 */
export type UseAnimeTimerOptions = PlaybackSettings &
  AnimationCallbacks<Timer> & {
    /**
     * Dependencies that should trigger timer re-initialization
     */
    deps?: unknown[];

    /**
     * Whether the timer should be enabled
     * @default true
     */
    enabled?: boolean;

    /**
     * Enable automatic loop count tracking
     * When true, the hook will automatically track and display loop count
     * @default false
     */
    trackLoopCount?: boolean;

    /**
     * Enable automatic iteration time tracking
     * When true, the hook will automatically track and display iteration time
     * @default false
     */
    trackIterationTime?: boolean;

    /**
     * Automatically update DOM refs with tracked values
     * When true, the hook will automatically update countRef and iterationTimeRef
     * @default false
     */
    autoUpdateRefs?: boolean;
  };

/**
 * Return type for useAnimeTimer hook
 */
export interface UseAnimeTimerReturn {
  /**
   * Playback control methods
   */
  controls: PlaybackControls;

  /**
   * Current timer state (reactive)
   */
  state: AnimationState;

  /**
   * Raw timer instance (escape hatch)
   */
  timer: Timer | null;

  /**
   * Whether the timer is currently running
   */
  isRunning: boolean;

  /**
   * Whether the timer is ready
   */
  isReady: boolean;

  /**
   * Tracked loop count (only available when trackLoopCount is true)
   */
  count: number;

  /**
   * Tracked iteration time in milliseconds (only available when trackIterationTime is true)
   */
  iterationTime: number;

  /**
   * Auto-managed ref for loop count display element
   * Attach this to your display element and set autoUpdateRefs to true
   */
  countRef: RefObject<HTMLSpanElement | null>;

  /**
   * Auto-managed ref for iteration time display element
   * Attach this to your display element and set autoUpdateRefs to true
   */
  iterationTimeRef: RefObject<HTMLSpanElement | null>;

  /**
   * Whether the component is mounted (useful for TanStack Start hydration fix)
   */
  isMounted: boolean;
}

// =============================================================================
// Timer Instance Types (from Anime.js)
// =============================================================================

/**
 * Internal Anime.js Timer type representation
 */
export interface Timer {
  id: string;
  progress: number;
  currentTime: number;
  readonly duration: number;
  readonly iterationDuration: number;
  readonly settlingDuration: number;
  paused: boolean;
  began: boolean;
  completed: boolean;
  reversed: boolean;
  backwards: boolean;
  persist: boolean;
  muted: boolean;
  readonly deltaTime: number;
  speed: number;
  fps: number;
  iterationTime: number;
  iterationCurrentTime: number;
  iterationProgress: number;
  currentIteration?: number;
  _currentIteration: number;

  // Methods
  play(): this;
  pause(): this;
  resume(): this;
  restart(): this;
  reverse(): this;
  alternate(): this;
  complete(muteCallbacks?: boolean | number): this;
  reset(softReset?: boolean): this;
  cancel(): this;
  revert(render?: boolean): this;
  refresh(): this;
  init(internalRender?: boolean): this;
  seek(time: number | string, muteCallbacks?: boolean | number, internalRender?: boolean | number): this;
  stretch(duration: number): this;
  /**
   * Returns a Promise that resolves with the callback's return value (and
   * awaits returned animations/promises) when the timer completes, or rejects
   * if the callback throws. The then() method can be directly inlined.
   */
  then<T = Omit<Timer, "then">>(
    callback?: (this: void, self: Omit<Timer, "then">) => T,
  ): Promise<Awaited<T>>;
}
