import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

interface VirtualListOptions<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;
}

interface VirtualListResult<T> {
  virtualItems: { item: T; index: number; style: React.CSSProperties }[];
  totalHeight: number;
  containerProps: {
    style: React.CSSProperties;
    onScroll: (e: React.UIEvent<HTMLElement>) => void;
    ref: React.RefObject<HTMLDivElement>;
  };
  innerProps: {
    style: React.CSSProperties;
  };
  scrollToIndex: (index: number) => void;
}

export function useVirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  overscan = 3
}: VirtualListOptions<T>): VirtualListResult<T> {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalHeight = items.length * itemHeight;

  const visibleRange = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    );
    return { startIndex, endIndex };
  }, [scrollTop, itemHeight, containerHeight, items.length, overscan]);

  const virtualItems = useMemo(() => {
    const result: { item: T; index: number; style: React.CSSProperties }[] = [];

    for (let i = visibleRange.startIndex; i <= visibleRange.endIndex; i++) {
      result.push({
        item: items[i],
        index: i,
        style: {
          position: 'absolute',
          top: i * itemHeight,
          left: 0,
          right: 0,
          height: itemHeight
        }
      });
    }

    return result;
  }, [items, visibleRange, itemHeight]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    if (containerRef.current) {
      const targetScrollTop = index * itemHeight;
      containerRef.current.scrollTop = targetScrollTop;
    }
  }, [itemHeight]);

  return {
    virtualItems,
    totalHeight,
    containerProps: {
      style: {
        height: containerHeight,
        overflow: 'auto',
        position: 'relative'
      },
      onScroll: handleScroll,
      ref: containerRef
    },
    innerProps: {
      style: {
        height: totalHeight,
        position: 'relative'
      }
    },
    scrollToIndex
  };
}

interface InfiniteScrollOptions<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  loadMore: () => Promise<void>;
  hasMore: boolean;
  threshold?: number;
}

export function useInfiniteVirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  loadMore,
  hasMore,
  threshold = 5
}: InfiniteScrollOptions<T>): VirtualListResult<T> & { isLoading: boolean } {
  const [isLoading, setIsLoading] = useState(false);
  const virtualList = useVirtualList({ items, itemHeight, containerHeight });

  const lastVisibleIndex = useMemo(() => {
    const lastItem = virtualList.virtualItems[virtualList.virtualItems.length - 1];
    return lastItem?.index ?? 0;
  }, [virtualList.virtualItems]);

  useEffect(() => {
    if (
      !isLoading &&
      hasMore &&
      items.length > 0 &&
      lastVisibleIndex >= items.length - threshold
    ) {
      setIsLoading(true);
      loadMore().finally(() => setIsLoading(false));
    }
  }, [lastVisibleIndex, items.length, hasMore, isLoading, loadMore, threshold]);

  return {
    ...virtualList,
    isLoading
  };
}

export function useWindowVirtualList<T>(
  items: T[],
  itemHeight: number,
  overscan = 3
): {
  virtualItems: { item: T; index: number; offsetTop: number }[];
  totalHeight: number;
} {
  const [scrollY, setScrollY] = useState(0);
  const [windowHeight, setWindowHeight] = useState(
    typeof window !== 'undefined' ? window.innerHeight : 800
  );

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    const handleResize = () => setWindowHeight(window.innerHeight);

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const totalHeight = items.length * itemHeight;

  const virtualItems = useMemo(() => {
    const startIndex = Math.max(0, Math.floor(scrollY / itemHeight) - overscan);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollY + windowHeight) / itemHeight) + overscan
    );

    const result: { item: T; index: number; offsetTop: number }[] = [];

    for (let i = startIndex; i <= endIndex; i++) {
      result.push({
        item: items[i],
        index: i,
        offsetTop: i * itemHeight
      });
    }

    return result;
  }, [items, scrollY, windowHeight, itemHeight, overscan]);

  return { virtualItems, totalHeight };
}
