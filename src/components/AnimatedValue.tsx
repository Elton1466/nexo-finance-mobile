import React, { useEffect, useRef, useState } from 'react';
import {
  StyleProp,
  Text,
  TextStyle,
} from 'react-native';
import { motion, useReducedMotionPreference } from '../theme';
import { formatCurrency } from '../utils';

export interface AnimatedValueProps {
  value: number;
  hidden?: boolean;
  hideValues?: boolean;
  hiddenPlaceholder?: string;
  formatter?: (val: number) => string;
  duration?: number;
  prefix?: string;
  suffix?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const AnimatedValue: React.FC<AnimatedValueProps> = ({
  value,
  hidden = false,
  hideValues = false,
  hiddenPlaceholder = 'R$ ••••',
  formatter = formatCurrency,
  duration = motion.duration.emphasis,
  prefix = '',
  suffix = '',
  style,
  accessibilityLabel,
}) => {
  const isReducedMotion = useReducedMotionPreference();
  const effectiveHidden = hidden || hideValues;
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const startVal = prevValueRef.current;
    const endVal = value;
    prevValueRef.current = value;

    if (startVal === endVal || isReducedMotion || effectiveHidden) {
      setDisplayValue(endVal);
      return;
    }

    const startTime = Date.now();
    const diff = endVal - startVal;

    const tick = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);

      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startVal + diff * easeProgress;

      setDisplayValue(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endVal);
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [value, duration, isReducedMotion, effectiveHidden]);

  if (effectiveHidden) {
    return (
      <Text
        style={style}
        accessibilityLabel={accessibilityLabel ?? 'Valor oculto'}
        accessibilityRole="text"
      >
        {hiddenPlaceholder}
      </Text>
    );
  }

  const formattedText = `${prefix}${formatter(displayValue)}${suffix}`;
  const finalAccessibleText = `${prefix}${formatter(value)}${suffix}`;

  return (
    <Text
      style={style}
      accessibilityLabel={accessibilityLabel ?? finalAccessibleText}
      accessibilityRole="text"
    >
      {formattedText}
    </Text>
  );
};
