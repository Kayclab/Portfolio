---
name: scroll-driven-animation
description: Creates premium scroll-driven website animations using Motion, GSAP ScrollTrigger, and Lenis. Use when building, modifying, or optimizing portfolio animations and scrolling interactions.
---

# Scroll-Driven Animation Skill

## Required Libraries
- Motion (Framer Motion) for component animations and transitions.
- GSAP for advanced timeline animations.
- GSAP ScrollTrigger for scroll-driven interactions.
- Lenis for smooth scrolling.

## Animation Guidelines

1. Use Lenis for smooth and natural scrolling.
2. Use GSAP ScrollTrigger for scroll-based animation timelines.
3. Use pinned sections for storytelling and immersive experiences where appropriate.
4. Use parallax effects for layered visual elements.
5. Use Motion for entrance animations, hover interactions, and UI transitions.
6. Animate typography, images, cards, and decorative elements based on scroll progress.
7. Keep animations fluid, intentional, and consistent.

## Technical Rules

- Properly synchronize Lenis with GSAP ScrollTrigger.
- Avoid conflicting scroll listeners.
- Use React hooks and lifecycle cleanup correctly.
- Prevent memory leaks and duplicated animations.
- Use client components when browser-based animation APIs are required.
- Avoid unnecessary re-renders.
- Ensure responsive behavior on mobile and desktop.
- Respect prefers-reduced-motion.
- Optimize animation performance using transform and opacity where possible.

## Design Direction

Create premium, modern, interactive portfolio experiences.

Prioritize:
- Smooth scroll transitions.
- Scroll-triggered reveals.
- Parallax storytelling.
- Horizontal scrolling sections when appropriate.
- Pinned project showcases.
- Animated typography.
- Layered visual transitions.

Do not add animations randomly. Every animation must support the visual hierarchy and user experience.

## Quality Assurance

Before completing:
- Test scrolling on desktop and mobile.
- Check animation synchronization.
- Verify that pinned sections do not break mobile layouts.
- Check for layout shifts and performance issues.
- Ensure all animations clean up correctly.