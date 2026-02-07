# 🎨 UniTea Homepage Visual Guide

## Layout Structure (Top to Bottom)

```
┌─────────────────────────────────────────────────────────────┐
│                         HEADER                               │
│  [Logo] UniTea                    [Login] [Register]        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      HERO SECTION                            │
│                    (Full Viewport)                           │
│                                                              │
│              ╔═══════════════════════════╗                  │
│              ║      U N I T E A          ║                  │
│              ║   (Letter-by-letter)      ║                  │
│              ╚═══════════════════════════╝                  │
│                                                              │
│     Your [Campus]. Your [Voice]. Your [Story].              │
│      ↑Red        ↑Yellow       ↑Purple                      │
│                                                              │
│    ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐                 │
│    │  3   │  │ 12   │  │ 45   │  │ 30   │                 │
│    │ DAYS │  │HOURS │  │ MINS │  │ SECS │                 │
│    └──────┘  └──────┘  └──────┘  └──────┘                 │
│     Red       Yellow    Purple    Orange                    │
│                                                              │
│         ┌─────────────────────────┐                         │
│         │   Post a Rumor  →       │                         │
│         └─────────────────────────┘                         │
│              (Red with glow)                                 │
│                                                              │
│  [Floating rumor cards in background]                       │
│  [Particle network with connections]                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    STATS SECTION                             │
│                                                              │
│           The Numbers Speak                                  │
│                                                              │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐                │
│   │  1247+   │  │   342+   │  │  5891+   │                │
│   │  Active  │  │ Verified │  │  Users   │                │
│   │  Rumors  │  │  Events  │  │  Online  │                │
│   └──────────┘  └──────────┘  └──────────┘                │
│      Red          Yellow        Purple                       │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                 TRENDING RUMORS                              │
│                                                              │
│           Trending Rumors                                    │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ New Student │  │ Professor   │  │ Free Pizza  │        │
│  │ Center      │  │ Martinez    │  │ at Library  │        │
│  │ Opening     │  │ at Concert  │  │             │        │
│  │             │  │             │  │ ✓ Verified  │        │
│  │ ✓ Verified  │  │ 💬 23       │  │ 💬 156      │        │
│  │ 💬 47       │  │             │  │             │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│     Red border     Yellow border    Purple border          │
│                                                              │
│  [Cards tilt in 3D on mouse movement]                       │
│  [Shimmer effect on hover]                                  │
│  [Floating animation]                                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                RUMOR CATEGORIES                              │
│                                                              │
│           Explore by Category                                │
│                                                              │
│  ┌──────────────┐  ┌──────┐  ┌──────┐                      │
│  │              │  │ 📚   │  │ 💬   │                      │
│  │   🎉 Events  │  │ Acad │  │Social│                      │
│  │              │  └──────┘  └──────┘                      │
│  │   234 rumors │                                            │
│  │              │  ┌─────────────────┐                      │
│  └──────────────┘  │  🏫 Campus Life │                      │
│                     └─────────────────┘                      │
│  ┌──────┐  ┌──────┐                                         │
│  │ 🍕   │  │ ⚽   │  ┌─────────────────┐                    │
│  │ Food │  │Sport│  │   🏠 Housing    │                    │
│  └──────┘  └──────┘  └─────────────────┘                    │
│                                                              │
│  [Asymmetrical grid with varying sizes]                     │
│  [Glow and tilt on hover]                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    LIVE FEED                                 │
│                                                              │
│  ┌──────────────────────┐  ┌──────────────┐                │
│  │   Rumor Feed         │  │   Sidebar    │                │
│  │   (Main content)     │  │   (Filters)  │                │
│  └──────────────────────┘  └──────────────┘                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                        FOOTER                                │
└─────────────────────────────────────────────────────────────┘
```

## Color Usage Map

### Red (#E63946)
- CTA buttons
- "Campus" highlight
- Days countdown
- Event category cards
- Active rumor counters

### Yellow (#FFDD00)
- "Voice" highlight
- Hours countdown
- Verified events counter
- Academic category cards
- Verified badges

### Purple (#9B59B6)
- "Story" highlight
- Minutes countdown
- Users online counter
- Social category cards
- Scrollbar

### Orange (#FF6700)
- Hover glows
- Seconds countdown
- Campus life category
- Button hover states
- Cursor glow

### White (#FFFFFF)
- Main text
- Headlines
- UNITEA logo text
- Card content

### Dark Charcoal (#0A0A0A)
- Background
- Card backgrounds (with transparency)

## Animation Highlights

### On Page Load
1. Particles fade in and start floating
2. UNITEA letters reveal one by one (0.05s delay each)
3. Tagline words appear with underlines
4. Countdown timer circles pulse in
5. CTA button slides up with glow

### On Scroll
1. Stats counters animate from 0 to target
2. Rumor cards float in with rotation
3. Category cards reveal with tilt
4. All sections use scroll triggers

### On Hover
1. Cards tilt in 3D following mouse
2. Shimmer effect sweeps across
3. Glow intensifies
4. Additional info reveals
5. Icons rotate and scale

### Continuous
1. Particles float up and down
2. Network lines pulse
3. Glows breathe in and out
4. Countdown updates every second
5. Background gradient follows cursor

## Interaction Patterns

### Magnetic Hover
- CTA button moves toward cursor
- Countdown circles respond to mouse
- Cards have subtle magnetic pull

### 3D Tilt
- Rumor cards tilt based on mouse position
- Perspective: 1000px
- Smooth spring physics

### Reveal on Hover
- Card summaries expand
- View Details button appears
- Comment count shows

### Cursor Reactive
- Background gradient follows cursor
- Particle movements influenced by mouse
- Glow effects track cursor position

## Responsive Breakpoints

### Mobile (< 640px)
- Single column layout
- Simplified animations
- Smaller text sizes
- Stacked countdown

### Tablet (640px - 1024px)
- 2-column grids
- Moderate animations
- Medium text sizes
- 2x2 countdown grid

### Desktop (> 1024px)
- Full cinematic experience
- All animations enabled
- Large text sizes
- Horizontal countdown row

---

This visual guide shows the complete structure and interaction patterns of the futuristic UniTea homepage.
