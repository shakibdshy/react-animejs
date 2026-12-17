/**
 * Common types shared across all animation primitives (Timer, Animation, Timeline)
 */

import type { RefObject } from "react";
import type { StaggerFunction } from "animejs";
import type { Easing, TweakRegister } from './easing';

// =============================================================================
// Playback Settings
// =============================================================================

/**
 * Playback settings shared by Timer, Animation, and Timeline
 */
export interface PlaybackSettings {
  /**
   * Optional identifier for the animation/timer/timeline (string or number).
   */
  id?: string | number;

  /**
   * Delay before the animation starts (in milliseconds)
   * @default 0
   */
  delay?: number;

  /**
   * Duration of the animation (in milliseconds)
   * @default 1000
   */
  duration?: number;

  /**
   * Number of times to loop the animation
   * - `true` = infinite loop
   * - `number` = specific number of loops
   * @default false
   */
  loop?: boolean | number;

  /**
   * Delay between each loop iteration (in milliseconds)
   * @default 0
   */
  loopDelay?: number;

  /**
   * Whether to alternate direction on each loop
   * @default false
   */
  alternate?: boolean;

  /**
   * Whether to play the animation in reverse
   * @default false
   */
  reversed?: boolean;

  /**
   * Whether to automatically start the animation
   * @default false (for React hooks, we default to false for better control)
   */
  autoplay?: boolean;

  /**
   * Target frame rate for the animation
   * @default null (uses default engine frame rate)
   */
  frameRate?: number | null;

  /**
   * Playback speed multiplier
   * - 1 = normal speed
   * - 0.5 = half speed
   * - 2 = double speed
   * @default 1
   */
  playbackRate?: number;

  /**
   * Easing function for the playback progress
   * @default 'linear'
   */
  playbackEase?: Easing;

  /**
   * Execution order priority within the engine tick loop.
   * Higher values execute first.
   * @default 0
   */
  priority?: number;

  /**
   * Whether the animation should persist in the engine after completion
   * @default false
   */
  persist?: boolean;

  /**
   * Disables value updates, callbacks, and completion promises while keeping
   * timing intact (Anime.js v5 `muted`).
   * @default false
   */
  muted?: boolean;
}

// =============================================================================
// Callbacks
// =============================================================================

/**
 * Animation lifecycle callbacks
 * @template T - The animation instance type
 */
export interface AnimationCallbacks<T = unknown> {
  /**
   * Executes a function when a timer starts (after any initial delay)
   * @default noop
   */
  onBegin?: (instance: T) => void;

  /**
   * Executes a function when all the iterations (loop) of a timer have finished playing
   * @default noop
   */
  onComplete?: (instance: T) => void;

  /**
   * Executes a function on every frames of a running timer at the specified frameRate
   * @default noop
   */
  onUpdate?: (instance: T) => void;

  /**
   * Executes a function after the values are applied to targets on every frame
   * @default noop
   */
  onRender?: (instance: T) => void;

  /**
   * Executes a function before the values are calculated on every frame
   * @default noop
   */
  onBeforeUpdate?: (instance: T) => void;

  /**
   * Executes a function every time a timer iteration completes
   * @default noop
   */
  onLoop?: (instance: T) => void;

  /**
   * Executes a function when a running timer is paused
   * @default noop
   */
  onPause?: (instance: T) => void;
}

// =============================================================================
// Playback Controls
// =============================================================================

/**
 * Playback control methods returned by animation hooks
 */
export interface PlaybackControls {
  /**
   * Starts or resumes the timer.
   */
  play: () => void;

  /**
   * Pauses a running timer.
   */
  pause: () => void;

  /**
   * Resumes a paused timer.
   */
  resume: () => void;

  /**
   * Restarts the timer from its initial position.
   */
  restart: () => void;

  /**
   * Reverses the timer direction.
   */
  reverse: () => void;

  /**
   * Toggles the timer direction.
   */
  alternate: () => void;

  /**
   * Finishes the timer and jumps to its end position.
   * @param muteCallbacks - Mute lifecycle callbacks for this call
   */
  complete: (muteCallbacks?: boolean | number) => void;

  /**
   * Resets the timer to its initial position without removing its internal state.
   * @param softReset - Preserve the clock's current time instead of seeking to 0
   */
  reset: (softReset?: boolean) => void;

  /**
   * Cancels the timer and resets its progression to 0.
   */
  cancel: () => void;

  /**
   * Reverts the timer to its initial state and removes it from the engine.
   * @param render - Pass false to restore values without seeking/rendering at 0
   */
  revert: (render?: boolean) => void;

  /**
   * Seeks to a specific time or progress.
   * @param time - Time in ms or progress string (e.g., '50%')
   * @param muteCallbacks - Mute lifecycle callbacks for this seek
   * @param internalRender - Skip the internal render pass when true
   */
  seek: (time: number | string, muteCallbacks?: boolean | number, internalRender?: boolean | number) => void;

  /**
   * Stretches the timer duration.
   * @param duration - New duration in milliseconds
   */
  stretch: (duration: number) => void;

  /**
   * Recalculates the values of the animation.
   */
  refresh: () => void;

  /**
   * Set the playback rate dynamically.
   * @param rate - Speed multiplier (1 = normal, 0.5 = half, 2 = double)
   */
  setPlaybackRate: (rate: number) => void;

  /**
   * Set the frame rate dynamically.
   * @param fps - Target frames per second
   */
  setFrameRate: (fps: number) => void;
}

// =============================================================================
// Animation State
// =============================================================================

/**
 * Reactive animation state
 */
export interface AnimationState {
  /**
   * Unique identifier for the animation
   */
  id: string;

  /**
   * Current progress (0 to 1)
   */
  progress: number;

  /**
   * Current time in milliseconds
   */
  currentTime: number;

  /**
   * Total duration in milliseconds
   */
  duration: number;

  /**
   * Whether the animation is currently paused
   */
  paused: boolean;

  /**
   * Whether the animation has begun playing
   */
  began: boolean;

  /**
   * Whether the animation has completed
   */
  completed: boolean;

  /**
   * Whether the animation is playing in reverse
   */
  reversed: boolean;

  /**
   * Current loop iteration (0-indexed)
   */
  currentIteration: number;

  /**
   * Time in ms elapsed between the current and previous frame
   */
  deltaTime: number;

  /**
   * Current iteration time in ms
   */
  iterationCurrentTime: number;

  /**
   * Progress of the current iteration from 0 to 1
   */
  iterationProgress: number;

  /**
   * Current playbackRate multiplier
   */
  speed: number;

  /**
   * Current frameRate of the timer
   */
  fps: number;

  /**
   * Whether the timer is currently playing backwards
   */
  backwards: boolean;

  /**
   * Timeline labels and their positions (if applicable)
   */
  labels?: Record<string, number>;
}

/**
 * Initial/default animation state
 */
export const INITIAL_ANIMATION_STATE: AnimationState = {
  id: "",
  progress: 0,
  currentTime: 0,
  duration: 0,
  paused: true,
  began: false,
  completed: false,
  reversed: false,
  currentIteration: 0,
  deltaTime: 0,
  iterationCurrentTime: 0,
  iterationProgress: 0,
  speed: 1,
  fps: 0,
  backwards: false,
  labels: {},
};

// =============================================================================
// Target Types
// =============================================================================

/**
 * Valid animation target types
 */
export type AnimationTarget =
  | string // CSS selector
  | HTMLElement
  | SVGElement
  | NodeList
  // Array types are handled by AnimationTargets
  | RefObject<HTMLElement | SVGElement | null>
  | object
  | null;

/**
 * Multiple targets
 */
export type AnimationTargets = AnimationTarget | AnimationTarget[];

export type {
  EasingName,
  EasingPattern,
  EasingFunction,
  Easing,
  SpringParams,
} from './easing';

// =============================================================================
// Value Types
// =============================================================================

/**
 * Value returned by a per-target property function (v5 supports booleans and
 * easing/tween-keyframe values alongside numbers and strings).
 */
export type PropertyFunctionReturn =
  | string
  | number
  | boolean
  | Easing
  | TweakRegister
  | PropertyKeyframe
  | Array<string | number | boolean | PropertyKeyframe>;

/**
 * Per-target function value
 */
export type PropertyFunctionValue = (
  target: Element,
  index: number,
  targets: Element[],
  prevTween?: unknown,
) => PropertyFunctionReturn;

/**
 * Editor widget metadata accepted alongside `to` on `set()` / timeline `set()`
 * values (Anime.js v5.1). Anime only animates `to` and passes metadata through
 * to editor integrations.
 */
export interface SetValueMetadata {
  min?: number;
  max?: number;
  step?: number;
  options?: Array<number | string>;
}

/**
 * Primitive tween value
 */
export type PropertyParamValue =
  | string
  | number
  | boolean
  | PropertyFunctionValue
  | Easing
  | TweakRegister;

/**
 * Animatable property value with optional from/to (mirrors Anime.js v5
 * `TweenKeyValue` plus v5.1 editor metadata)
 */
export interface PropertyKeyframe {
  from?: PropertyParamValue;
  to?: PropertyParamValue | [PropertyParamValue, PropertyParamValue];
  fromTo?: [PropertyParamValue, PropertyParamValue];
  duration?: number | string | PropertyFunctionValue;
  delay?: number | string | PropertyFunctionValue;
  ease?: Easing;
  modifier?: (value: number) => number | string;
  composition?: "none" | "replace" | "blend" | (string & {});
  muted?: boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<number | string>;
}

/**
 * A single property value or keyframe array
 */
export type PropertyValue =
  | string
  | number
  | boolean
  | TweakRegister
  | PropertyKeyframe
  | PropertyKeyframe[]
  | Array<
      | string
      | number
      | boolean
      | PropertyKeyframe
      | [PropertyParamValue, PropertyParamValue]
    > // Keyframe values array (any length)
  | PropertyFunctionValue
  | StaggerFunction<string | number | boolean>;

// =============================================================================
// Utility Types
// =============================================================================

/**
 * Make all properties optional and allow undefined
 */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Extract the element type from a ref
 */
export type RefElement<T> = T extends RefObject<infer E> ? E : never;
