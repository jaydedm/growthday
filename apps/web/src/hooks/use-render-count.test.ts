import { useRenderCount } from './use-render-count';
import { renderHook } from '@testing-library/react';

describe('useRenderCount', () => {
  it('should increment the render count on each render', () => {
    const { result, rerender } = renderHook(() => useRenderCount());

    // After the first render, the count should be 1
    expect(result.current()).toBe(1);

    // Trigger a re-render
    rerender();

    // After the second render, the count should be 2
    expect(result.current()).toBe(2);

    // Trigger another re-render
    rerender();

    // After the third render, the count should be 3
    expect(result.current()).toBe(3);
  });
});
