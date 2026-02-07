# 🎨 UniTea - Futuristic Homepage Design

## 🚀 Overview

This is a **completely redesigned, futuristic homepage** for UniTea that creates a bold, cinematic, never-seen-before experience. The design emphasizes advanced animations, micro-interactions, and a stunning visual aesthetic that will absolutely WOW students.

## 🎨 Color Palette

The new design uses a vibrant, high-energy color scheme:

- **Red** (#E63946) - Primary action color, used for CTAs and important highlights
- **Yellow** (#FFDD00) - Secondary highlight color for verified content
- **Purple** (#9B59B6) - Accent color for interactive elements
- **Orange** (#FF6700) - Tertiary accent for hover effects and glows
- **White** (#FFFFFF) - Primary text color
- **Dark Charcoal** (#0A0A0A) - Background color

**NO blue or green** - as per requirements!

## ✨ Key Features

### 1. **Hero Section** (`HeroNew.tsx`)
- **Letter-by-letter UNITEA animation** with 3D transforms and glitch effects
- **Color-highlighted tagline** with animated underlines (Campus in Red, Voice in Yellow, Story in Purple)
- **Circular countdown timer** with magnetic hover effects
  - Days: Red border with pulsing glow
  - Hours: Yellow border with pulsing glow
  - Minutes: Purple border with pulsing glow
  - Seconds: Orange border with pulsing glow
- **Floating rumor cards** in the background with cursor-reactive animations
- **Particle network** with animated connections
- **Dynamic gradient background** that follows cursor movement
- **Magnetic CTA button** with pulse animations and hover glow

### 2. **Stats Section** (`StatsSection.tsx`)
- **Animated counters** that count up when scrolled into view
- Three key metrics:
  - Active Rumors (Red)
  - Verified Events (Yellow)
  - Users Online (Purple)
- Pulsing text shadows for futuristic effect

### 3. **Trending Rumors** (`TrendingRumors.tsx`)
- **3D card tilt effects** that respond to mouse movement
- **Floating animations** - cards gently float up and down
- **Hover-reveal summaries** - additional info appears on hover
- **Shimmer effects** on hover
- **Verified badges** with pulsing glows
- **Asymmetrical card layout** for visual interest

### 4. **Rumor Categories** (`RumorCategories.tsx`)
- **Asymmetrical grid** with varying card sizes (small, medium, large)
- **Tilt and glow effects** on hover
- **Animated borders** with gradient shimmer
- **Emoji icons** that rotate on hover
- **Animated gradient title** that cycles through all colors
- **Floating decorative particles** in the background

## 🎭 Advanced Animations

### CSS Animations (in `globals.css`)
- `pulse-glow-red` - Red pulsing glow effect
- `pulse-glow-yellow` - Yellow pulsing glow effect
- `pulse-glow-purple` - Purple pulsing glow effect
- `pulse-glow-orange` - Orange pulsing glow effect
- `shimmer` - Horizontal shimmer effect
- `neon-pulse` - Neon glow pulse
- `magnetic-hover` - Subtle scale animation
- `glitch-1` & `glitch-2` - Glitch distortion effects
- `letter-reveal` - 3D letter entrance animation
- `float` - Floating motion
- `scanline` - Cyberpunk scanline effect

### Framer Motion Features
- **Scroll-triggered animations** - Elements animate in as you scroll
- **Parallax effects** - Multi-layered depth
- **Magnetic hover** - Elements move toward cursor
- **3D transforms** - Cards tilt in 3D space
- **Spring physics** - Natural, bouncy animations
- **Stagger animations** - Sequential reveals

## 🎯 Design Philosophy

### Breaking Traditional Layouts
- Overlapping sections create depth
- Asymmetrical grids avoid monotony
- Mix of horizontal and vertical scroll areas
- Floating elements break grid constraints

### Micro-Interactions Everywhere
- Hover effects on all interactive elements
- Cursor-reactive highlights
- Magnetic hover on buttons
- Glow effects that pulse and breathe
- Smooth transitions between states

### Cinematic Experience
- Full-screen hero section
- Dramatic scroll reveals
- Particle effects and network visualizations
- Dynamic backgrounds that respond to user input
- Noise texture overlay for depth

## 📱 Responsiveness

The design is fully responsive with breakpoints for:
- **Mobile** (< 640px): Simplified animations, stacked layout
- **Tablet** (640px - 1024px): 2-column grids, moderate animations
- **Desktop** (> 1024px): Full cinematic experience with all effects

## 🎨 Typography

- **Headings**: Bold, large, attention-grabbing
- **Body**: Clean, readable, with good contrast
- **Mono**: Used for technical info (trust scores, timestamps)

## 🔧 Technical Implementation

### Component Structure
```
page.tsx (Main homepage)
├── HeroNew.tsx (Hero section)
├── StatsSection.tsx (Animated counters)
├── TrendingRumors.tsx (Floating cards)
├── RumorCategories.tsx (Asymmetrical grid)
├── RumorFeed.tsx (Live feed)
└── Sidebar.tsx (Sidebar content)
```

### Key Dependencies
- **Framer Motion** - Advanced animations
- **React** - Component framework
- **Next.js** - App framework
- **Tailwind CSS v4** - Styling (inline theme)

## 🎬 Animation Timeline

### Hero Section
1. **0.0s** - Particle network fades in
2. **0.5s** - UNITEA letters reveal one by one
3. **1.2s** - Tagline words fade in with underlines
4. **3.2s** - Countdown timer appears
5. **3.6s** - CTA button slides up
6. **4.0s** - Scroll indicator fades in

### Scroll Experience
- Stats counters animate when 50% visible
- Cards float in with stagger delay
- Categories reveal with rotation
- All sections use `whileInView` for scroll triggers

## 🌟 Unique Features

1. **Never-Seen-Before Aesthetic**
   - Combination of glitch, neon, and glassmorphism
   - Particle networks with animated connections
   - 3D card tilts with mouse tracking
   - Magnetic hover effects

2. **Interactive Background**
   - Cursor-reactive gradient
   - Floating particles
   - Network lines that pulse
   - Noise texture overlay

3. **Motion-Based Navigation**
   - Sections slide and shift based on scroll
   - Parallax depth creates immersion
   - Smooth scroll to sections

4. **Experimental Interactions**
   - Countdown timer with magnetic hover
   - Hover-reveal card summaries
   - Shimmer effects on interaction
   - Pulsing verified badges

## 🎯 Goal Achievement

When a student lands on UniTea's homepage, they will feel:

✅ **"This isn't just a rumor site—it's alive, interactive, and like nothing I've seen before."**

- Bold, cinematic design ✓
- Futuristic motion and interactivity ✓
- Clear storytelling: Hero → Stats → Trending → Categories → Feed ✓
- No blue, no green ✓
- Advanced animations and micro-interactions ✓
- Asymmetrical, dynamic layouts ✓

## 🚀 Running the Project

```bash
cd /home/usman/Desktop/unitea/frontend
npm run dev
```

Visit `http://localhost:3000` to see the futuristic homepage in action!

## 📝 Notes

- All animations are optimized for performance
- Accessibility features maintained (keyboard navigation, ARIA labels)
- SEO best practices implemented
- Mobile-first responsive design
- No placeholder content - all real, working demonstrations

---

**Built with ❤️ and cutting-edge web technologies to create an unforgettable first impression.**
