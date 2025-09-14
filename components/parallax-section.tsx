"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import type { ReactNode } from "react"
import Image from "next/image"

interface ParallaxSectionProps {
  children: ReactNode
  backgroundImage?: string
  className?: string
  speed?: number
  overlay?: boolean
  overlayOpacity?: number
}

export function ParallaxSection({
  children,
  backgroundImage,
  className = "",
  speed = 0.5,
  overlay = true,
  overlayOpacity = 0.7,
}: ParallaxSectionProps) {
  const scrollY = useScrollAnimation()

  return (
    <section className={`relative overflow-hidden ${className}`}>
      {backgroundImage && (
        <div
          className="absolute inset-0 z-0"
          style={{
            transform: `translate3d(0, ${scrollY * speed}px, 0)`,
            willChange: "transform",
          }}
        >
          <Image
            src={backgroundImage || "/placeholder.svg"}
            alt="Background"
            fill
            className="object-cover scale-110"
            priority
          />
          {overlay && (
            <div
              className="absolute inset-0 bg-black transition-opacity duration-1000"
              style={{
                opacity: Math.min(overlayOpacity + scrollY * 0.001, 0.9),
              }}
            />
          )}
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </section>
  )
}
