import type {
  Timeline,
  TimelineAnimationPosition,
  TimelineCallParams,
  TimelineEntry,
  TimelineMarkerParams,
  TimelinePosition,
  TimelineSyncParams,
} from '../types';
import { resolveScopedTarget } from './targets';

function resolveSyncTarget(target: unknown): unknown {
  if (
    target &&
    typeof target === 'object' &&
    'current' in target &&
    'current' in (target as { current?: unknown })
  ) {
    return (target as { current: unknown }).current ?? null;
  }

  return target;
}

/**
 * Resolve a sync target or sync params object, resolving refs (including refs
 * inside arrays) recursively. Returns `null` when nothing resolvable remains.
 */
export function resolveTimelineSyncArgument(
  input: unknown,
): { kind: 'target'; value: unknown } | { kind: 'params'; value: TimelineSyncParams } | null {
  if (Array.isArray(input)) {
    const resolved = input
      .map((item) => resolveSyncTarget(item))
      .filter((item) => item !== null && item !== undefined);
    return resolved.length > 0 ? { kind: 'target', value: resolved } : null;
  }

  if (
    input &&
    typeof input === 'object' &&
    'target' in input &&
    !('current' in input)
  ) {
    const params = input as TimelineSyncParams & TimelineMarkerParams;
    // Distinguish native sync params ({ target, id?, muted? }) from a target
    // that happens to expose a `target` property (e.g. JSAnimation has no
    // top-level `target`, but guard on the marker shape keys anyway).
    const keys = Object.keys(input).filter(
      (key) => key !== 'target' && key !== 'id' && key !== 'muted',
    );
    if (keys.length === 0) {
      const rawTarget = params.target;
      if (Array.isArray(rawTarget)) {
        const resolved = rawTarget
          .map((item) => resolveSyncTarget(item))
          .filter((item) => item !== null && item !== undefined);
        if (resolved.length === 0) return null;
        return {
          kind: 'params',
          value: { ...params, target: resolved as TimelineSyncParams['target'] },
        };
      }
      const resolved = resolveSyncTarget(rawTarget);
      if (resolved === null || resolved === undefined) return null;
      return {
        kind: 'params',
        value: { ...params, target: resolved as TimelineSyncParams['target'] },
      };
    }
  }

  const resolved = resolveSyncTarget(input);
  if (resolved === null || resolved === undefined) return null;
  return { kind: 'target', value: resolved };
}

/** Append one declarative entry using the same rules for all call sites. */
export function appendTimelineEntry(
  timeline: Timeline,
  entry: TimelineEntry,
  positionOverride?: TimelineAnimationPosition,
  scopeRoot?: HTMLElement | null
): boolean {
  const rawPosition = positionOverride ?? entry.position;
  const position = rawPosition as TimelinePosition | undefined;
  const animationPosition = rawPosition as TimelineAnimationPosition | undefined;

  if ('label' in entry) {
    timeline.label(entry.label, position);
    return true;
  }

  if ('callback' in entry) {
    const rawCallback = entry.callback;
    if (typeof rawCallback === 'function') {
      if (entry.id !== undefined || entry.muted !== undefined) {
        const params: TimelineCallParams = {
          callback: rawCallback,
          ...(entry.id !== undefined ? { id: entry.id } : {}),
          ...(entry.muted !== undefined ? { muted: entry.muted } : {}),
        };
        timeline.call(params, position);
      } else {
        timeline.call(rawCallback, position);
      }
    } else if (rawCallback && typeof rawCallback === 'object') {
      timeline.call(
        {
          ...rawCallback,
          ...(entry.id !== undefined ? { id: entry.id } : {}),
          ...(entry.muted !== undefined ? { muted: entry.muted } : {}),
        },
        position,
      );
    }
    return true;
  }

  if ('target' in entry) {
    const isObjectForm =
      entry.target &&
      typeof entry.target === 'object' &&
      !Array.isArray(entry.target) &&
      !('current' in entry.target) &&
      'target' in entry.target;
    const raw = isObjectForm
      ? {
          ...(entry.target as TimelineSyncParams),
          ...(entry.id !== undefined ? { id: entry.id } : {}),
          ...(entry.muted !== undefined ? { muted: entry.muted } : {}),
        }
      : entry.target;
    const resolved = resolveTimelineSyncArgument(raw);
    if (!resolved) return false;
    if (resolved.kind === 'params') {
      timeline.sync(resolved.value, position);
    } else if (
      entry.id !== undefined ||
      entry.muted !== undefined
    ) {
      timeline.sync(
        {
          target: resolved.value as TimelineSyncParams['target'],
          ...(entry.id !== undefined ? { id: entry.id } : {}),
          ...(entry.muted !== undefined ? { muted: entry.muted } : {}),
        },
        position,
      );
    } else {
      timeline.sync(resolved.value, position);
    }
    return true;
  }

  if ('targets' in entry) {
    const { targets, position: _entryPosition, ...animationParams } = entry;
    const resolvedTarget = resolveScopedTarget(targets, scopeRoot);
    if (!resolvedTarget) return false;

    timeline.add(resolvedTarget as never, animationParams as never, animationPosition);
    return true;
  }

  const { position: _entryPosition, ...timerParams } = entry;
  timeline.add(timerParams as never, position);
  return true;
}
