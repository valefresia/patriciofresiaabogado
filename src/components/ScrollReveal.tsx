import { useEffect, useRef, useState, type ReactNode } from 'react'

interface ScrollRevealProps {
  children: ReactNode
}

export function ScrollReveal({ children }: ScrollRevealProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(() => (
    typeof window === 'undefined'
    || typeof window.matchMedia === 'undefined'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || typeof window.IntersectionObserver === 'undefined'
  ))

  useEffect(() => {
    if (visible) return
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true)
        observer.unobserve(element)
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    observer.observe(element)
    return () => observer.disconnect()
  }, [visible])

  return (
    <div ref={elementRef} className={`scroll-reveal${visible ? ' is-visible' : ''}`}>
      {children}
    </div>
  )
}
