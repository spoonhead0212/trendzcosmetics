"use client";

import { useEffect, useState } from "react";

export function useDebouncedValue<T>(
  value: T,
  delay = 1500
//   searched item & delay time
): T {
  const [debouncedValue, setDebouncedValue] = useState(value); 
//   incoming value

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    // run this code after 1.5 sec

    return () => clearTimeout(timer);
  }, [value, delay]);
//   if value or delay changes run this code

  return debouncedValue;
//   return the value
}