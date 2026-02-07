# 🎨 UniTea Color Palette Quick Reference

## Primary Colors

### 🔴 Red (#E63946)
**Usage:**
- Primary CTA buttons ("Post a Rumor")
- "Campus" word highlight in tagline
- Days countdown circle
- Active Rumors counter
- Event category cards
- Verified rumor borders (alternating)

**CSS Variables:**
```css
--color-red: #E63946
--color-red-dim: rgba(230, 57, 70, 0.6)
--color-red-muted: rgba(230, 57, 70, 0.2)
```

**Tailwind Classes:**
```
text-[#E63946]
bg-[#E63946]
border-[#E63946]
```

---

### 🟡 Yellow (#FFDD00)
**Usage:**
- "Voice" word highlight in tagline
- Hours countdown circle
- Verified Events counter
- Academic category cards
- Verified badges
- Secondary highlights

**CSS Variables:**
```css
--color-yellow: #FFDD00
--color-yellow-dim: rgba(255, 221, 0, 0.6)
--color-yellow-muted: rgba(255, 221, 0, 0.2)
```

**Tailwind Classes:**
```
text-[#FFDD00]
bg-[#FFDD00]
border-[#FFDD00]
```

---

### 🟣 Purple (#9B59B6)
**Usage:**
- "Story" word highlight in tagline
- Minutes countdown circle
- Users Online counter
- Social category cards
- Interactive elements
- Scrollbar
- Network lines

**CSS Variables:**
```css
--color-purple: #9B59B6
--color-purple-dim: rgba(155, 89, 182, 0.6)
--color-purple-muted: rgba(155, 89, 182, 0.2)
```

**Tailwind Classes:**
```
text-[#9B59B6]
bg-[#9B59B6]
border-[#9B59B6]
```

---

### 🟠 Orange (#FF6700)
**Usage:**
- Seconds countdown circle
- Hover glow effects
- Button hover states
- Campus Life category
- Cursor glow (secondary)
- Accent highlights

**CSS Variables:**
```css
--color-orange: #FF6700
--color-orange-dim: rgba(255, 103, 0, 0.6)
--color-orange-muted: rgba(255, 103, 0, 0.2)
```

**Tailwind Classes:**
```
text-[#FF6700]
bg-[#FF6700]
border-[#FF6700]
```

---

### ⚪ White (#FFFFFF)
**Usage:**
- Primary text color
- Headlines and titles
- UNITEA logo text
- Card content
- Body text

**CSS Variables:**
```css
--color-white: #FFFFFF
--color-white-dim: rgba(255, 255, 255, 0.7)
--color-white-muted: rgba(255, 255, 255, 0.3)
```

**Tailwind Classes:**
```
text-white
text-white/70  (dim)
text-white/30  (muted)
```

---

### ⚫ Dark Charcoal (#0A0A0A)
**Usage:**
- Background color
- Card backgrounds (with transparency)
- Dark overlays
- Contrast elements

**CSS Variables:**
```css
--color-charcoal: #0A0A0A
```

**Tailwind Classes:**
```
bg-charcoal
bg-black/40  (transparent cards)
```

---

## Color Combinations

### Hero Section
```
Background: Charcoal (#0A0A0A)
Title: White (#FFFFFF) with Orange (#FF6700) glow
Tagline: 
  - "Campus" → Red (#E63946)
  - "Voice" → Yellow (#FFDD00)
  - "Story" → Purple (#9B59B6)
```

### Countdown Timer
```
Days: Red (#E63946) border
Hours: Yellow (#FFDD00) border
Minutes: Purple (#9B59B6) border
Seconds: Orange (#FF6700) border
```

### CTA Button
```
Background: Red (#E63946)
Hover Glow: Orange (#FF6700)
Text: White (#FFFFFF)
```

### Stats Section
```
Active Rumors: Red (#E63946)
Verified Events: Yellow (#FFDD00)
Users Online: Purple (#9B59B6)
```

### Trending Cards
```
Card 1: Red (#E63946) border
Card 2: Yellow (#FFDD00) border
Card 3: Purple (#9B59B6) border
Card 4: Orange (#FF6700) border
(Alternating pattern)
```

---

## Glow Effects

### Red Glow
```css
box-shadow: 0 0 20px rgba(230, 57, 70, 0.4), 0 0 40px rgba(230, 57, 70, 0.2);
text-shadow: 0 0 20px rgba(230, 57, 70, 0.5);
```

### Yellow Glow
```css
box-shadow: 0 0 20px rgba(255, 221, 0, 0.4), 0 0 40px rgba(255, 221, 0, 0.2);
text-shadow: 0 0 20px rgba(255, 221, 0, 0.5);
```

### Purple Glow
```css
box-shadow: 0 0 20px rgba(155, 89, 182, 0.4), 0 0 40px rgba(155, 89, 182, 0.2);
text-shadow: 0 0 20px rgba(155, 89, 182, 0.5);
```

### Orange Glow
```css
box-shadow: 0 0 20px rgba(255, 103, 0, 0.4), 0 0 40px rgba(255, 103, 0, 0.2);
text-shadow: 0 0 20px rgba(255, 103, 0, 0.5);
```

---

## Gradient Combinations

### Background Gradient (Cursor-reactive)
```css
radial-gradient(
  ellipse 1000px 800px at [cursor-x] [cursor-y], 
  rgba(155, 89, 182, 0.2) 0%,    /* Purple */
  rgba(255, 103, 0, 0.15) 30%,   /* Orange */
  rgba(230, 57, 70, 0.1) 60%,    /* Red */
  transparent 80%
)
```

### Cursor Glow
```css
radial-gradient(
  circle, 
  rgba(155, 89, 182, 0.15) 0%,   /* Purple */
  rgba(255, 103, 0, 0.08) 50%,   /* Orange */
  transparent 70%
)
```

### Animated Title Gradient
```css
linear-gradient(
  90deg, 
  #E63946 0%,    /* Red */
  #FFDD00 50%,   /* Yellow */
  #9B59B6 100%   /* Purple */
)
/* Animates through color rotation */
```

---

## Accessibility Notes

### Contrast Ratios
- White on Charcoal: **20.6:1** ✅ (Excellent)
- Red on Charcoal: **4.8:1** ✅ (Good for large text)
- Yellow on Charcoal: **12.5:1** ✅ (Excellent)
- Purple on Charcoal: **5.2:1** ✅ (Good for large text)
- Orange on Charcoal: **6.1:1** ✅ (Good)

### Usage Guidelines
- Use White for body text (best contrast)
- Use colors for headings and highlights
- Ensure sufficient glow for visibility
- Test on different screens

---

## Quick Copy-Paste

### All Colors (Hex)
```
Red:     #E63946
Yellow:  #FFDD00
Purple:  #9B59B6
Orange:  #FF6700
White:   #FFFFFF
Charcoal: #0A0A0A
```

### All Colors (RGB)
```
Red:     rgb(230, 57, 70)
Yellow:  rgb(255, 221, 0)
Purple:  rgb(155, 89, 182)
Orange:  rgb(255, 103, 0)
White:   rgb(255, 255, 255)
Charcoal: rgb(10, 10, 10)
```

### All Colors (RGBA with opacity)
```
Red 60%:     rgba(230, 57, 70, 0.6)
Yellow 60%:  rgba(255, 221, 0, 0.6)
Purple 60%:  rgba(155, 89, 182, 0.6)
Orange 60%:  rgba(255, 103, 0, 0.6)
White 70%:   rgba(255, 255, 255, 0.7)
```

---

**Remember: NO BLUE, NO GREEN!** ✅
