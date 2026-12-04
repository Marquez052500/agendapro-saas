import React, { useEffect, useState } from 'react';
import { useSpring } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  formatLocale?: boolean;
}

export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  formatLocale = true,
}: AnimatedNumberProps) {
  const spring = useSpring(0, { stiffness: 90, damping: 20 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => unsubscribe();
  }, [spring]);

  const formatted = formatLocale
    ? displayValue.toLocaleString('es-CO')
    : String(displayValue);

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}