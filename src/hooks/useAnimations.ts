import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';

export function useOnboardingAnimation(isActive: boolean = true) {
  const containerRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!containerRef.current || !isActive) return;

    const container = containerRef.current;
    const steps = container.querySelectorAll('[data-onboarding-step]');
    const highlights = container.querySelectorAll('[data-onboarding-highlight]');

    timelineRef.current = gsap.timeline({ paused: true });

    gsap.set(steps, { opacity: 0, y: 20 });
    gsap.set(highlights, { scale: 0.9, opacity: 0 });

    timelineRef.current
      .to(steps, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        ease: 'power2.out'
      })
      .to(highlights, {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        stagger: 0.1,
        ease: 'back.out(1.7)'
      }, '-=0.3');

    timelineRef.current.play();

    return () => {
      timelineRef.current?.kill();
    };
  }, [isActive]);

  return containerRef;
}

export function useFadeInAnimation() {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    gsap.fromTo(
      elementRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
    );
  }, []);

  return elementRef;
}

export function useStaggerAnimation(selector: string, delay: number = 0.1) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const elements = containerRef.current.querySelectorAll(selector);

    gsap.fromTo(
      elements,
      { opacity: 0, y: 15 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        stagger: delay,
        ease: 'power2.out'
      }
    );
  }, [selector, delay]);

  return containerRef;
}

export function useHoverAnimation() {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;

    const handleEnter = () => {
      gsap.to(element, {
        scale: 1.02,
        duration: 0.2,
        ease: 'power2.out'
      });
    };

    const handleLeave = () => {
      gsap.to(element, {
        scale: 1,
        duration: 0.2,
        ease: 'power2.out'
      });
    };

    element.addEventListener('mouseenter', handleEnter);
    element.addEventListener('mouseleave', handleLeave);

    return () => {
      element.removeEventListener('mouseenter', handleEnter);
      element.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  return elementRef;
}

export function useCountUpAnimation(
  targetValue: number,
  duration: number = 1,
  decimals: number = 0
) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const animationRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!valueRef.current) return;

    const obj = { value: 0 };

    animationRef.current = gsap.to(obj, {
      value: targetValue,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        if (valueRef.current) {
          valueRef.current.textContent = obj.value.toFixed(decimals);
        }
      }
    });

    return () => {
      animationRef.current?.kill();
    };
  }, [targetValue, duration, decimals]);

  return valueRef;
}

export function useScrollReveal(threshold: number = 0.1) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;

    gsap.set(element, { opacity: 0, y: 30 });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            gsap.to(element, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power2.out'
            });
            observer.unobserve(element);
          }
        });
      },
      { threshold }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [threshold]);

  return elementRef;
}

export function useProgressAnimation(progress: number) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!barRef.current) return;

    gsap.to(barRef.current, {
      width: `${progress}%`,
      duration: 0.5,
      ease: 'power2.out'
    });
  }, [progress]);

  return barRef;
}

export function useShakeAnimation() {
  const elementRef = useRef<HTMLDivElement>(null);

  const shake = useCallback(() => {
    if (!elementRef.current) return;

    gsap.to(elementRef.current, {
      x: [-10, 10, -8, 8, -5, 5, 0],
      duration: 0.5,
      ease: 'power2.out'
    });
  }, []);

  return { ref: elementRef, shake };
}

export function usePulseAnimation(active: boolean = false) {
  const elementRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    if (!elementRef.current) return;

    if (active) {
      animationRef.current = gsap.to(elementRef.current, {
        scale: 1.05,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut'
      });
    } else {
      animationRef.current?.kill();
      gsap.set(elementRef.current, { scale: 1 });
    }

    return () => {
      animationRef.current?.kill();
    };
  }, [active]);

  return elementRef;
}

export function useSlideTransition(direction: 'left' | 'right' | 'up' | 'down' = 'right') {
  const elementRef = useRef<HTMLDivElement>(null);

  const slideIn = useCallback(() => {
    if (!elementRef.current) return;

    const positions = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      up: { x: 0, y: -100 },
      down: { x: 0, y: 100 }
    };

    gsap.fromTo(
      elementRef.current,
      { ...positions[direction], opacity: 0 },
      { x: 0, y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
    );
  }, [direction]);

  const slideOut = useCallback(() => {
    if (!elementRef.current) return;

    const positions = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      up: { x: 0, y: -100 },
      down: { x: 0, y: 100 }
    };

    return gsap.to(elementRef.current, {
      ...positions[direction],
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in'
    });
  }, [direction]);

  return { ref: elementRef, slideIn, slideOut };
}
