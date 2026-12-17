/**
 * Timeline-specific types for useAnimeTimeline hook
 */

import type { RefObject } from "react";
import type { StaggerFunction } from "animejs";
import type {
  AnimationCallbacks,
  AnimationState,
  AnimationTargets,
  Easing,
  PlaybackControls,
  PlaybackSettings,
  SetValueMetadata,
} from "./common";
import type {
  AnimatableProperties,
  JSAnimation,
  TweenParameters,
} from "./animation";
import type { Timer, UseAnimeTimerOptions } from "./timer";
import type { TweakRegister } from "./easing";
import type { WAAPIAnimation } from "./waapi";

// =============================================================================
// Timeline Position & Marker Types
// =============================================================================

/**
 * Timeline position: absolute ms, relative string (`'+=100'`, `'-=100'`,
 * `'*=.5'`, `'<'`, `'<<'`, `'<<+=250'`), label, or stagger function.
 */
export type TimelinePosition = number | string | StaggerFunction<number | string>;

/**
 * Timeline animation/set position, which also accepts an editor tweak
 * register (`{ type, defaultValue }`).
 */
export type TimelineAnimationPosition = TimelinePosition | TweakRegister;

/**
 * Identity and muting for timeline call/sync markers (Anime.js v5).
 */
export interface TimelineMarkerParams {
  id?: string | number;
  muted?: boolean;
}

/**
 * Object form accepted by `timeline.call()`.
 */
export interface TimelineCallParams<T extends Timeline = Timeline>
  extends TimelineMarkerParams {
  callback: (tl: T) => void;
}

/**
 * Timeline sync targets accepted by `timeline.sync()`.
 */
export type TimelineSyncTarget =
  | Timeline
  | JSAnimation
  | Timer
  | WAAPIAnimation
  | Animation
  | RefObject<Timeline | JSAnimation | Timer | WAAPIAnimation | Animation | null>;

/**
 * Object form accepted by `timeline.sync()`.
 */
export interface TimelineSyncParams extends TimelineMarkerParams {
  target: TimelineSyncTarget | unknown | Array<TimelineSyncTarget | unknown>;
}

// =============================================================================
// Timeline Entry Types
// =============================================================================

/**
 * Single timeline animation segment
 */
export interface TimelineAnimationEntry
  extends
    Partial<AnimatableProperties>,
    TweenParameters,
    Omit<PlaybackSettings, "autoplay"> {
  /**
   * Target element(s) for this animation segment
   */
  targets: AnimationTargets;

  /**
   * Position in the timeline
   * - number: absolute time in ms
   * - '+=100': 100ms after previous ends
   * - '-=100': 100ms before previous ends
   * - '<': start of previous
   * - '>': end of previous
   * - string: percentage or label
   */
  position?: TimelineAnimationPosition;
}

/**
 * Timeline timer segment
 */
export interface TimelineTimerEntry extends UseAnimeTimerOptions {
  /**
   * Position in the timeline
   */
  position?: TimelinePosition;
}

/**
 * Timeline function call
 */
export interface TimelineCallEntry extends TimelineMarkerParams {
  /**
   * Function to call, or native `{ callback, id?, muted? }` params object.
   */
  callback: ((tl: Timeline) => void) | TimelineCallParams;

  /**
   * Position in the timeline
   */
  position?: TimelinePosition;
}

export interface TimelineSyncEntry extends TimelineMarkerParams {
  /**
   * Timeline or animation (or array of them) to sync. Accepts raw instances,
   * refs returned by the library hooks, or native `{ target, id?, muted? }`.
   */
  target:
    | TimelineSyncTarget
    | unknown
    | Array<TimelineSyncTarget | unknown>
    | TimelineSyncParams;

  /**
   * Position in the timeline
   */
  position?: TimelinePosition;
}

/**
 * All possible timeline entries
 */
export type TimelineEntry =
  | TimelineAnimationEntry
  | TimelineTimerEntry
  | TimelineCallEntry
  | TimelineSyncEntry
  | TimelineLabel;

/**
 * Timeline label for marking positions
 */
export interface TimelineLabel {
  label: string;
  position?: TimelinePosition;
}

/**
 * Timeline child can be an entry or a label
 */
export type TimelineChild = TimelineEntry | TimelineLabel;

// =============================================================================
// Timeline Options
// =============================================================================

/**
 * Timeline defaults that apply to all children
 */
export type TimelineDefaults = Omit<PlaybackSettings, "autoplay"> &
  TweenParameters &
  Partial<AnimatableProperties> & {
    ease?: Easing;
  };

/**
 * Options for useAnimeTimeline hook
 */
export type UseAnimeTimelineOptions = PlaybackSettings &
  AnimationCallbacks<Timeline> & {
    /**
     * Default settings for all timeline children
     */
    defaults?: TimelineDefaults;

    /**
     * Enable timeline composition mode (Anime.js v5).
     * @default true
     */
    composition?: boolean;

    /**
     * Dependencies that should trigger timeline re-initialization
     */
    deps?: unknown[];

    /**
     * Whether the timeline should be enabled
     * @default true
     */
    enabled?: boolean;
  };

/**
 * Timeline-specific control methods
 */
export interface TimelineControls extends PlaybackControls {
  /**
   * Add a new animation to the timeline
   */
  add: (entry: TimelineEntry, position?: TimelineAnimationPosition) => void;

  /**
   * Sync another timeline or WAAPI animation. Accepts a target, an array of
   * targets, or `{ target, id?, muted? }`.
   */
  sync: (
    target:
      | TimelineSyncTarget
      | TimelineSyncTarget[]
      | TimelineSyncParams
      | unknown,
    position?: TimelinePosition,
  ) => void;

  /**
   * Call a function at a specific position. Accepts a callback or
   * `{ callback, id?, muted? }`.
   */
  call: (
    callback: ((tl: Timeline) => void) | TimelineCallParams,
    position?: TimelinePosition,
  ) => void;

  /**
   * Add a label to the timeline
   */
  label: (name: string, position?: TimelinePosition) => void;

  /**
   * Set values of targets at a specific position
   */
  set: (
    targets: AnimationTargets,
    parameters: Partial<AnimatableProperties> & Partial<SetValueMetadata>,
    position?: TimelineAnimationPosition,
  ) => void;

  /**
   * Remove targets or instances from the timeline
   */
  remove: (
    targetsOrInstance: AnimationTargets | Timeline | unknown,
    propertyOrPosition?: string | number,
  ) => void;

  /**
   * Initialize/Render the timeline state immediately
   */
  init: (internalRender?: boolean) => void;
}

/**
 * Return type for useAnimeTimeline hook
 */
export interface UseAnimeTimelineReturn {
  /**
   * Timeline-specific playback control methods
   */
  controls: TimelineControls;

  /**
   * Current timeline state (reactive)
   */
  state: AnimationState;

  /**
   * Ref to the timeline instance - use .current to get the latest value
   * This is a ref so consumers can always access the most recent instance
   */
  timeline: RefObject<Timeline | null>;

  /**
   * Whether the timeline is currently playing
   */
  isPlaying: boolean;

  /**
   * Whether the timeline is ready
   */
  isReady: boolean;
}

// =============================================================================
// Timeline Instance Types (from Anime.js)
// =============================================================================

/**
 * Internal Anime.js Timeline type representation
 */
export interface Timeline {
  id: string;
  progress: number;
  currentTime: number;
  readonly duration: number;
  readonly iterationDuration: number;
  readonly settlingDuration: number;
  readonly deltaTime: number;
  paused: boolean;
  began: boolean;
  completed: boolean;
  reversed: boolean;
  persist: boolean;
  muted: boolean;
  labels: Record<string, number>;
  defaults?: TimelineDefaults;
  composition?: boolean;
  backwards?: boolean;
  currentIteration?: number;
  _currentIteration: number;

  // Methods
  add(
    targets: AnimationTargets,
    parameters: Partial<AnimatableProperties> &
      TweenParameters &
      PlaybackSettings,
    position?: TimelineAnimationPosition,
  ): this;
  add(parameters: UseAnimeTimerOptions, position?: TimelinePosition): this;
  set(
    targets: AnimationTargets,
    parameters: Partial<AnimatableProperties> & Partial<SetValueMetadata>,
    position?: TimelineAnimationPosition,
  ): this;
  remove(
    targetsOrInstance: AnimationTargets | Timeline | unknown,
    propertyOrPosition?: string | number,
  ): this;
  sync(
    timeline:
      | TimelineSyncTarget
      | TimelineSyncTarget[]
      | TimelineSyncParams
      | unknown,
    position?: TimelinePosition,
  ): this;
  call(
    callback: ((tl: Timeline) => void) | TimelineCallParams,
    position?: TimelinePosition,
  ): this;
  label(name: string, position?: TimelinePosition): this;
  init(internalRender?: boolean): this;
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
  seek(time: number | string, muteCallbacks?: boolean | number, internalRender?: boolean | number): this;
  stretch(duration: number): this;
  then<T = Omit<Timeline, "then">>(
    callback?: (this: void, self: Omit<Timeline, "then">) => T,
  ): Promise<Awaited<T>>;
}
