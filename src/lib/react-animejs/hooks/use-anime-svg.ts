import { type RefObject, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { animate } from 'animejs';
import type { AnimationState, JSAnimation, PlaybackControls } from '../types';
import {
  buildCallbackConfig,
  cleanUndefinedValues,
  DEFAULT_ANIMATION_STATE,
  extractAnimationState,
  safeJsonStringify,
  useScopeContext,
} from '../core';

export interface SvgComponentRef {
  controls: PlaybackControls;
  state: AnimationState;
  animation: JSAnimation | null;
  isReady: boolean;
  isPlaying: boolean;
  getAnimation: () => JSAnimation | null;
}

export function useSvgPlaybackControls(
  animationRef: RefObject<JSAnimation | null>,
  setAnimationState: (state: AnimationState) => void
): PlaybackControls {
  return useMemo(
    () => ({
      play: () => {
        if (!animationRef.current) return;
        animationRef.current.play();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      pause: () => {
        if (!animationRef.current) return;
        animationRef.current.pause();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      resume: () => {
        if (!animationRef.current) return;
        animationRef.current.resume();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      restart: () => {
        if (!animationRef.current) return;
        animationRef.current.restart();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      reverse: () => {
        if (!animationRef.current) return;
        animationRef.current.reverse();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      alternate: () => {
        if (!animationRef.current) return;
        animationRef.current.alternate();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      complete: (muteCallbacks?: boolean | number) => {
        if (!animationRef.current) return;
        animationRef.current.complete(muteCallbacks);
        setAnimationState(extractAnimationState(animationRef.current));
      },
      reset: (softReset?: boolean) => {
        if (!animationRef.current) return;
        animationRef.current.reset(softReset);
        setAnimationState(extractAnimationState(animationRef.current));
      },
      cancel: () => {
        if (!animationRef.current) return;
        animationRef.current.cancel();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      revert: (render?: boolean) => {
        if (!animationRef.current) return;
        animationRef.current.revert(render);
        setAnimationState(extractAnimationState(animationRef.current));
      },
      refresh: () => {
        if (!animationRef.current) return;
        animationRef.current.refresh();
        setAnimationState(extractAnimationState(animationRef.current));
      },
      seek: (
        time: number | string,
        muteCallbacks?: boolean | number,
        internalRender?: boolean | number,
      ) => {
        if (!animationRef.current) return;
        animationRef.current.seek(time, muteCallbacks, internalRender);
        setAnimationState(extractAnimationState(animationRef.current));
      },
      stretch: (duration: number) => {
        if (!animationRef.current) return;
        animationRef.current.stretch(duration);
        setAnimationState(extractAnimationState(animationRef.current));
      },
      setPlaybackRate: (rate: number) => {
        if (!animationRef.current) return;
        animationRef.current.speed = rate;
        setAnimationState(extractAnimationState(animationRef.current));
      },
      setFrameRate: (fps: number) => {
        if (!animationRef.current) return;
        (animationRef.current as JSAnimation & { fps?: number }).fps = fps;
        setAnimationState(extractAnimationState(animationRef.current));
      },
    }),
    [animationRef, setAnimationState]
  );
}

// -----------------------------------------------------------------------------
// Shared SVG Animation Hook
// -----------------------------------------------------------------------------

export interface SvgAnimationOptions<TTarget = any, TConfig = any> {
  enabled: boolean;
  autoplay?: boolean;
  deps: unknown[];
  specificOptions: Record<string, unknown>; // properties specific to the SVG animation type
  callbacks: {
    onBegin?: (anim: any) => void;
    onComplete?: (anim: any) => void;
    onUpdate?: (anim: any) => void;
    onRender?: (anim: any) => void;
    onBeforeUpdate?: (anim: any) => void;
    onLoop?: (anim: any) => void;
    onPause?: (anim: any) => void;
    onReady?: (api: any) => void;
    onControlsReady?: (controls: PlaybackControls) => void;
    onStateChange?: (state: AnimationState) => void;
  };
  animationProps: Record<string, unknown>; // standard anime properties
  createConfig: (source: SVGElement) => { target: TTarget; config: TConfig } | null;
  refValueBuilder: (base: SvgComponentRef) => any;
  forwardedRef: any;
}

export function useSvgAnimation<TSvg extends SVGElement = SVGElement>({
  enabled,
  autoplay = false,
  deps = [],
  specificOptions,
  callbacks,
  animationProps,
  createConfig,
  refValueBuilder,
  forwardedRef,
}: SvgAnimationOptions) {
  const childRef = useRef<TSvg | null>(null);
  const animationRef = useRef<JSAnimation | null>(null);
  const scopeContext = useScopeContext();
  const { rootRef: scopeRootRef, isScoped, registerCleanup } = scopeContext;
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;
  const animationPropsRef = useRef(animationProps);
  animationPropsRef.current = animationProps;
  const autoplayRef = useRef(autoplay);
  autoplayRef.current = autoplay;
  const createConfigRef = useRef(createConfig);
  createConfigRef.current = createConfig;
  const readyNotifiedRef = useRef(false);
  const controlsNotifiedRef = useRef(false);

  const [state, setState] = useState<AnimationState>(DEFAULT_ANIMATION_STATE);
  const [isReady, setIsReady] = useState(false);

  const controls = useSvgPlaybackControls(animationRef, setState);

  const optionsJson = useMemo(
    () =>
      safeJsonStringify({
        ...specificOptions,
        enabled,
        autoplay,
        animationProps,
      }),
    [specificOptions, enabled, autoplay, animationProps]
  );

  const depsHash = useMemo(() => safeJsonStringify(deps), [deps]);

  const baseRefValue: SvgComponentRef = useMemo(
    () => ({
      controls,
      state,
      animation: animationRef.current,
      isReady,
      isPlaying: !state.paused && state.began && !state.completed,
      getAnimation: () => animationRef.current,
    }),
    [controls, state, isReady]
  );

  const refValue = useMemo(() => refValueBuilder(baseRefValue), [refValueBuilder, baseRefValue]);

  useImperativeHandle(forwardedRef, () => refValue, [refValue]);

  useEffect(() => {
    let unregisterScopedCleanup: (() => void) | undefined;

    if (!enabled) {
      setIsReady(false);
      readyNotifiedRef.current = false;
      return;
    }

    const source = childRef.current;
    if (!source) {
      return;
    }

    const compiled = createConfigRef.current(source);
    if (!compiled) return;

    const config: Record<string, unknown> = {
      ...compiled.config,
      ...animationPropsRef.current,
      autoplay: autoplayRef.current,
    };

    Object.assign(
      config,
      buildCallbackConfig(
        setState,
        extractAnimationState,
        callbacksRef.current,
        DEFAULT_ANIMATION_STATE,
      )
    );

    cleanUndefinedValues(config);

    const animation = animate(compiled.target as any, config as any) as unknown as JSAnimation;
    animationRef.current = animation;
    setState(extractAnimationState(animation));
    setIsReady(true);

    if (isScoped && registerCleanup) {
      unregisterScopedCleanup = registerCleanup(() => {
        animationRef.current?.revert();
      });
    }

    return () => {
      unregisterScopedCleanup?.();
      animationRef.current?.revert();
      animationRef.current = null;
      setIsReady(false);
    };
  }, [enabled, optionsJson, depsHash, scopeRootRef, isScoped, registerCleanup]);

  useEffect(() => {
    if (callbacksRef.current.onControlsReady && !controlsNotifiedRef.current) {
      callbacksRef.current.onControlsReady?.(controls);
      controlsNotifiedRef.current = true;
    }
  }, [controls]);

  useEffect(() => {
    if (isReady && callbacksRef.current.onReady && !readyNotifiedRef.current) {
      callbacksRef.current.onReady(refValue);
      readyNotifiedRef.current = true;
    }
  }, [isReady, refValue]);

  useEffect(() => {
    callbacksRef.current.onStateChange?.(state);
  }, [state]);

  return { childRef };
}
