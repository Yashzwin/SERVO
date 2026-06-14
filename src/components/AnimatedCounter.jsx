import React from 'react';
import useAnimatedCounter from '../hooks/useAnimatedCounter';

/**
 * Formats a number with commas and optional decimal places.
 * Large numbers are abbreviated (e.g. 1.2M, 345K).
 */
function formatCount(count) {
  if (count >= 1_000_000) {
    const millions = count / 1_000_000;
    return millions % 1 === 0
      ? `${millions}M`
      : `${millions.toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1000) {
    return count.toLocaleString('en-US');
  }
  // For decimals like 25.4
  if (!Number.isInteger(count)) {
    return count.toFixed(1);
  }
  return String(count);
}

/**
 * AnimatedCounter — a reusable, self-animating number display.
 *
 * @param {number}  value     – the target number to animate to
 * @param {number}  duration  – animation duration in ms (default 2000)
 * @param {string}  suffix    – text appended after the number (e.g. "+", "%", "Kg")
 * @param {string}  prefix    – text prepended before the number (e.g. "$")
 * @param {string}  className – additional CSS class names
 * @param {number}  decimals  – decimal places (auto-detected if omitted)
 */
export default function AnimatedCounter({
  value,
  duration = 2000,
  suffix = '',
  prefix = '',
  className = '',
  decimals,
}) {
  const { count, ref } = useAnimatedCounter(value, duration, decimals);

  return (
    <span
      ref={ref}
      className={`counter-value ${className}`.trim()}
      style={{ display: 'inline-block' }}
    >
      {prefix}
      {formatCount(count)}
      {suffix}
    </span>
  );
}
