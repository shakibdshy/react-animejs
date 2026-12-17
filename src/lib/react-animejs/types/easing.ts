import type {
  Spring as AnimeSpring,
  SpringParams as AnimeSpringParams,
  TweakRegister as AnimeTweakRegister,
} from 'animejs';

export type EasingName =
  | 'linear'
  | 'none'
  | 'in'
  | 'out'
  | 'inOut'
  | 'outIn'
  | 'inQuad'
  | 'outQuad'
  | 'inOutQuad'
  | 'outInQuad'
  | 'inCubic'
  | 'outCubic'
  | 'inOutCubic'
  | 'outInCubic'
  | 'inQuart'
  | 'outQuart'
  | 'inOutQuart'
  | 'outInQuart'
  | 'inQuint'
  | 'outQuint'
  | 'inOutQuint'
  | 'outInQuint'
  | 'inSine'
  | 'outSine'
  | 'inOutSine'
  | 'outInSine'
  | 'inCirc'
  | 'outCirc'
  | 'inOutCirc'
  | 'outInCirc'
  | 'inExpo'
  | 'outExpo'
  | 'inOutExpo'
  | 'outInExpo'
  | 'inBounce'
  | 'outBounce'
  | 'inOutBounce'
  | 'outInBounce'
  | 'inBack'
  | 'outBack'
  | 'inOutBack'
  | 'outInBack'
  | 'inElastic'
  | 'outElastic'
  | 'inOutElastic'
  | 'outInElastic';

export type EasingPattern =
  | `in(${number})`
  | `out(${number})`
  | `inOut(${number})`
  | `outIn(${number})`
  | `spring(${number})`
  | `spring(${number}, ${number})`
  | `steps(${number})`
  | `steps(${number}, start)`
  | `steps(${number}, end)`
  | `cubicBezier(${number}, ${number}, ${number}, ${number})`
  | `linear(${number}, ${number})`
  | `irregular(${number})`
  | `irregular(${number}, ${number})`
  | `irregular(${number}, ${number}, ${number})`;

export type EasingFunction = (t: number) => number;

export type Easing =
  | EasingName
  | EasingPattern
  | EasingFunction
  | AnimeSpring
  | TweakRegister
  | (string & {});

/** Anime.js v5 Spring instance (has stretch() and minSettlingDuration) */
export type Spring = AnimeSpring;

/** Anime.js v5 editor tweak register ({ type, defaultValue }). */
export type TweakRegister = AnimeTweakRegister;

/** Anime.js v5 spring parameters. */
export type SpringParams = AnimeSpringParams;
