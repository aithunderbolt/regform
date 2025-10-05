# Theme & Styling Guide

## 🎨 Using the Theme System

### In Components

```typescript
import { useTheme } from '../contexts/ThemeContext'

function MyComponent() {
  const { theme, toggleTheme } = useTheme()
  
  return (
    <button onClick={toggleTheme}>
      Current theme: {theme}
    </button>
  )
}
```

### CSS Classes for Dark Mode

All Tailwind classes support dark mode with the `dark:` prefix:

```jsx
<div className="bg-white dark:bg-gray-800">
  <h1 className="text-gray-900 dark:text-white">
    Hello World
  </h1>
</div>
```

## 🎭 Animation Patterns

### Page Entry Animation

```typescript
import { motion } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
>
  Content
</motion.div>
```

### Button with Hover/Tap

```typescript
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="btn btn-primary"
>
  Click Me
</motion.button>
```

### Card Hover Effect

```typescript
<motion.div
  whileHover={{ y: -8, transition: { duration: 0.2 } }}
  className="glass-card"
>
  Card Content
</motion.div>
```

### Staggered List Animation

```typescript
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
}

<motion.div variants={containerVariants} initial="hidden" animate="visible">
  {items.map(item => (
    <motion.div key={item.id} variants={itemVariants}>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

## 🎯 Pre-built Components

### Glass Card

```jsx
<div className="glass-card">
  <!-- Automatically has hover effect -->
</div>
```

### Gradient Text

```jsx
<h1 className="gradient-text">
  Beautiful Gradient
</h1>
```

### Glass Input

```jsx
<input
  type="text"
  className="input"
  placeholder="Search..."
/>
```

### Primary Button

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="btn btn-primary"
>
  Submit
</motion.button>
```

### Secondary Button

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="btn btn-secondary"
>
  Cancel
</motion.button>
```

### Danger Button

```jsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="btn btn-danger"
>
  Delete
</motion.button>
```

## 🌈 Color Palette

### Primary Gradients

```jsx
// Indigo to Purple
<div className="bg-gradient-to-r from-indigo-600 to-purple-600">

// With transparency for glass effect
<div className="bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10">
```

### Status Colors

```jsx
// Active (Green)
<span className="bg-green-500/20 text-green-700 dark:text-green-300 border border-green-500/30">

// Inactive (Gray)
<span className="bg-gray-500/20 text-gray-700 dark:text-gray-300 border border-gray-500/30">

// Scheduled (Blue)
<span className="bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30">

// Closed (Red)
<span className="bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/30">
```

## 🎨 Backdrop Blur Levels

```jsx
// Extra Small
<div className="backdrop-blur-xs">

// Small  
<div className="backdrop-blur-sm">

// Medium
<div className="backdrop-blur">

// Large
<div className="backdrop-blur-lg">

// Extra Large
<div className="backdrop-blur-xl">

// 2XL
<div className="backdrop-blur-2xl">
```

## 📦 Common Patterns

### Loading State

```jsx
<motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  animate={{ opacity: 1, scale: 1 }}
  className="text-center"
>
  <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
  <p className="text-gray-600 dark:text-gray-400">Loading...</p>
</motion.div>
```

### Empty State

```jsx
<motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  animate={{ opacity: 1, scale: 1 }}
  className="text-center py-16 card"
>
  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 flex items-center justify-center">
    <Icon className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
  </div>
  <p className="text-gray-600 dark:text-gray-400 mb-6 text-lg">No items found</p>
  <button className="btn btn-primary">Create New</button>
</motion.div>
```

### Search Input with Icon

```jsx
<div className="relative group">
  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-hover:text-indigo-500" />
  <input
    type="text"
    placeholder="Search..."
    className="w-full pl-12 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/50 rounded-xl backdrop-blur-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 text-gray-900 dark:text-gray-100"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
</div>
```

### Checkbox/Toggle Section

```jsx
<div className="flex items-center gap-3 p-4 bg-white/30 dark:bg-gray-700/30 rounded-xl backdrop-blur-sm">
  <input
    type="checkbox"
    id="myCheckbox"
    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
  />
  <label htmlFor="myCheckbox" className="text-sm font-medium text-gray-700 dark:text-gray-300">
    Enable Feature
  </label>
</div>
```

### Badge

```jsx
<span className="px-3 py-1 text-xs font-medium rounded-full backdrop-blur-lg bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30">
  New
</span>
```

### Action Buttons Row

```jsx
<div className="flex flex-wrap gap-2">
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="flex-1 btn btn-secondary text-sm flex items-center justify-center gap-1"
  >
    <Icon className="w-4 h-4" />
    Action
  </motion.button>
  
  <motion.button
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    className="btn btn-secondary text-sm p-2"
  >
    <Icon className="w-4 h-4" />
  </motion.button>
</div>
```

## 🎬 Animation Best Practices

1. **Use GPU-accelerated properties**: `transform`, `opacity`, `scale`
2. **Avoid animating**: `width`, `height`, `top`, `left` (use `transform` instead)
3. **Duration guidelines**:
   - Quick interactions: 200-300ms
   - Page transitions: 300-500ms
   - Attention-seeking: 500-800ms
4. **Easing**: Use `ease-out` for entries, `ease-in` for exits, `ease-in-out` for hovers
5. **Reduce motion**: Consider adding `prefers-reduced-motion` support for accessibility

## 🌟 Pro Tips

1. **Layering**: Use z-index and stacking contexts to create depth
2. **Shadows**: Combine box-shadow with backdrop-blur for best glass effect
3. **Gradients**: Use low opacity gradients (10-20%) for subtle effects
4. **Borders**: Use semi-transparent borders (`border-white/20`) for glass edges
5. **Hover states**: Always provide visual feedback on interactive elements
6. **Dark mode**: Test both themes - adjust opacity/transparency as needed
7. **Animations**: Less is more - don't overdo it
8. **Performance**: Use `will-change` sparingly, let Framer Motion handle it

## 🚀 Quick Start Checklist

- [ ] Wrap app with `ThemeProvider`
- [ ] Add `Navbar` to main layout
- [ ] Use `motion.div` for animated components
- [ ] Apply `glass-card` or `card` class to containers
- [ ] Use `gradient-text` for headings
- [ ] Add `dark:` variants to all color classes
- [ ] Test both light and dark themes
- [ ] Verify animations are smooth
- [ ] Check responsive design on mobile

## 📚 Resources

- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Glassmorphism CSS Generator](https://glassmorphism.com/)
- [Color Palette Generator](https://coolors.co/)

