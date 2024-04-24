import { useEffect, useRef } from 'react';

export function useUpdatedValue<T>(input: T) {
  const ref = useRef(input);
  useEffect(() => {
    ref.current = input;
  }, [input]);
  return ref;
}
