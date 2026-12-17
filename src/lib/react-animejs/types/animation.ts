/**
 * Animation-specific types for useAnime hook
 */

import type { RefObject } from "react";
import type React from "react";
import type { ScrollObserver, StaggerFunction } from "animejs";
import type {
  AnimationCallbacks,
  AnimationState,
  AnimationTargets,
  Easing,
  PlaybackControls,
  PlaybackSettings,
  PropertyValue,
} from "./common";
import type { UseAnimeScrollTriggerOptions } from "./events";

// =============================================================================
// Animatable CSS Properties
// =============================================================================

/**
 * CSS Transform properties
 */
export interface TransformProperties {
  translateX?: PropertyValue;
  translateY?: PropertyValue;
  x?: PropertyValue;
  y?: PropertyValue;
  translateZ?: PropertyValue;
  translate?: PropertyValue;
  rotate?: PropertyValue;
  rotateX?: PropertyValue;
  rotateY?: PropertyValue;
  rotateZ?: PropertyValue;
  scale?: PropertyValue;
  scaleX?: PropertyValue;
  scaleY?: PropertyValue;
  scaleZ?: PropertyValue;
  skew?: PropertyValue;
  skewX?: PropertyValue;
  skewY?: PropertyValue;
  perspective?: PropertyValue;
}

/**
 * Common CSS properties that can be animated
 */
export interface CSSAnimatableProperties {
  // Opacity & Visibility
  opacity?: PropertyValue;
  visibility?: PropertyValue;

  // Dimensions
  width?: PropertyValue;
  height?: PropertyValue;
  minWidth?: PropertyValue;
  minHeight?: PropertyValue;
  maxWidth?: PropertyValue;
  maxHeight?: PropertyValue;

  // Spacing
  margin?: PropertyValue;
  marginTop?: PropertyValue;
  marginRight?: PropertyValue;
  marginBottom?: PropertyValue;
  marginLeft?: PropertyValue;
  padding?: PropertyValue;
  paddingTop?: PropertyValue;
  paddingRight?: PropertyValue;
  paddingBottom?: PropertyValue;
  paddingLeft?: PropertyValue;

  // Position
  top?: PropertyValue;
  right?: PropertyValue;
  bottom?: PropertyValue;
  left?: PropertyValue;

  // Colors
  color?: PropertyValue;
  backgroundColor?: PropertyValue;
  borderColor?: PropertyValue;
  outlineColor?: PropertyValue;
  fill?: PropertyValue;
  stroke?: PropertyValue;

  // Border
  borderWidth?: PropertyValue;
  borderRadius?: PropertyValue;
  borderTopLeftRadius?: PropertyValue;
  borderTopRightRadius?: PropertyValue;
  borderBottomLeftRadius?: PropertyValue;
  borderBottomRightRadius?: PropertyValue;

  // Box
  boxShadow?: PropertyValue;
  outline?: PropertyValue;
  outlineOffset?: PropertyValue;

  // Typography
  fontSize?: PropertyValue;
  fontWeight?: PropertyValue;
  letterSpacing?: PropertyValue;
  lineHeight?: PropertyValue;
  textIndent?: PropertyValue;
  wordSpacing?: PropertyValue;

  // Flex/Grid
  flexGrow?: PropertyValue;
  flexShrink?: PropertyValue;
  flexBasis?: PropertyValue;
  gap?: PropertyValue;

  // SVG
  strokeWidth?: PropertyValue;
  strokeDasharray?: PropertyValue;
  strokeDashoffset?: PropertyValue;

  // Filters
  filter?: PropertyValue;
  backdropFilter?: PropertyValue;

  // Clip
  clipPath?: PropertyValue;

  // Z-index
  zIndex?: PropertyValue;
}

/**
 * All animatable properties (CSS + Transform)
 */
export interface AnimatableProperties
  extends TransformProperties, CSSAnimatableProperties {
  /**
   * Custom CSS property or any additional property
   * Allows animating any CSS custom property (--my-prop) or other properties
   */
  [key: string]: any;
}

// =============================================================================
// Animation Options
// =============================================================================

/**
 * Tween-specific parameters
 */
export interface TweenParameters {
  /**
   * Easing function for this animation
   * @default 'outQuad'
   */
  ease?: Easing;

  /**
   * Round values to the nearest integer
   * @default false
   */
  round?: boolean | number;

  /**
   * Modifier function applied to the animated value
   */
  modifier?: (value: number) => number | string;

  /**
   * Composition mode for overlapping animations
   * - 'none' = no composition
   * - 'replace' = replace previous animation value
   * - 'blend' = blend with previous animation
   */
  composition?: "none" | "replace" | "blend" | (string & {});
}

/**
 * Stagger configuration
 */
export interface StaggerOptions {
  /**
   * Starting value for stagger (number or timeline position string).
   * @default 0
   */
  start?: number | string;

  /**
   * Direction of stagger
   * Supports "first", "last", "center", "random", explicit index, or
   * [x, y] / [x, y, z] normalized coordinates for grid origin.
   */
  from?: "first" | "last" | "center" | "random" | number | number[];

  /**
   * Reverses the stagger order.
   */
  reversed?: boolean;

  /**
   * Grid configuration for 2D/3D stagger.
   * - [columns, rows] or [columns, rows, layers]: explicit grid dimensions
   * - true: auto-compute grid from element positions
   */
  grid?: [number, number] | [number, number, number] | boolean;

  /**
   * Axis for grid stagger
   */
  axis?: "x" | "y" | "z";

  /**
   * Easing applied to the stagger distribution.
   */
  ease?: Easing;

  /**
   * @deprecated Use `ease` (Anime.js v5 name).
   */
  easing?: Easing;

  /**
   * Custom total used by `from`, `total`, and `use` resolution.
   */
  total?: number;

  /**
   * Custom index source: a target property name or a resolver function.
   */
  use?: string | ((target: any, index: number, length: number) => number);

  /**
   * Modifier applied to each resolved stagger value.
   */
  modifier?: (value: number) => number | string;

  /**
   * Random offset added to each staggered value; a pair ramps the offset
   * from the first to the last value.
   */
  jitter?: number | [number, number];

  /**
   * Seed for deterministic random jitter/from-random draws.
   */
  seed?: boolean | number;
}

// =============================================================================
// useAnime Hook Types
// =============================================================================

/**
 * Options for useAnime hook
 */
export type UseAnimeOptions = Omit<PlaybackSettings, "autoplay" | "delay"> & {
  /**
   * Delay before the animation starts, or a native Anime.js stagger function
   * that resolves a delay per target.
   */
  delay?: number | StaggerFunction<number>;
} &
  AnimationCallbacks<JSAnimation> &
  TweenParameters &
  Partial<AnimatableProperties> & {
    /**
     * Whether the animation should automatically start.
     * Supports native Anime.js scroll observers via `autoplay: onScroll(...)`
     * and React-friendly `onScroll()` parameter objects.
     * @default false
     */
    autoplay?: boolean | ScrollObserver | UseAnimeScrollTriggerOptions;

    /**
     * CSS selector to target elements within the scoped root
     * Use this instead of ref when targeting multiple elements
     */
    selector?: string;

    /**
     * External targets to animate (alternative to ref)
     */
    targets?: AnimationTargets;

    /**
     * Delay each target's animation
     */
    stagger?: number | StaggerOptions;

    /**
     * Keyframes for the animation
     */
    keyframes?: Partial<AnimatableProperties>[];

    /**
     * Dependencies that should trigger animation re-initialization
     * Similar to useEffect dependencies
     */
    deps?: unknown[];

    /**
     * Whether the animation should be enabled
     * @default true
     */
    enabled?: boolean;

    /**
     * Shared controller from useAnimeControls
     * When provided, the animation will be registered with this controller
     */
     
    controller?: {
      register: (animation: any) => () => void;
    };
  };

/**
 * Return type for useAnime hook
 */
export type UseAnimeReturn<
  T extends HTMLElement | SVGElement = HTMLElement,
> = {
  /**
   * Ref to attach to the target element
   */
  ref: RefObject<T | null>;

  /**
   * Playback control methods
   */
  controls: PlaybackControls;

  /**
   * Current animation state (reactive)
   */
  state: AnimationState;

  /**
   * Ref to the animation instance - use .current to get the latest value
   * This is a ref so consumers can always access the most recent instance
   */
  animation: React.MutableRefObject<JSAnimation | null>;

  /**
   * Ref to the linked scroll observer when `autoplay` uses `onScroll()`
   */
  scrollObserver: React.MutableRefObject<ScrollObserver | null>;

  /**
   * Whether the animation is currently playing
   */
  isPlaying: boolean;

  /**
   * Whether the animation is ready (created and initialized)
   */
  isReady: boolean;
};

// =============================================================================
// Animation Instance Types (from Anime.js)
// =============================================================================

/**
 * Internal Anime.js JSAnimation type representation
 * This mirrors the actual Anime.js API for type safety
 */
export interface JSAnimation {
  id: string;
  progress: number;
  currentTime: number;
  readonly duration: number;
  readonly iterationDuration: number;
  readonly settlingDuration: number;
  readonly deltaTime: number;
  currentIteration?: number;
  iterationCurrentTime: number;
  iterationProgress: number;
  speed: number;
  fps: number;
  paused: boolean;
  began: boolean;
  completed: boolean;
  reversed: boolean;
  persist: boolean;
  muted: boolean;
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
  seek(time: number | string, muteCallbacks?: boolean | number, internalRender?: boolean | number): this;
  stretch(duration: number): this;
  init(internalRender?: boolean): this;
  then<T = Omit<JSAnimation, "then">>(
    callback?: (this: void, self: Omit<JSAnimation, "then">) => T,
  ): Promise<Awaited<T>>;
}
