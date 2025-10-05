# UI Testing Checklist

## 🎯 Visual & Functional Testing

### ✅ Theme System
- [ ] Toggle switches from light to dark mode smoothly
- [ ] Toggle switches from dark to light mode smoothly
- [ ] Theme persists after page refresh
- [ ] All pages work correctly in both themes
- [ ] Text is readable in both themes
- [ ] Icons are visible in both themes
- [ ] Gradients look good in both themes

### 🏠 Dashboard Page (`/`)
- [ ] Page loads with animated entry
- [ ] Form cards appear with staggered animation
- [ ] Hover over cards - they lift up with shadow
- [ ] Search bar filters forms in real-time
- [ ] Filter dropdown works (All/Active/Inactive)
- [ ] "New Form" button has hover/click animations
- [ ] Status badges display correct colors
- [ ] Banner images display properly
- [ ] Registration counts are visible
- [ ] Date/time information formats correctly
- [ ] Action buttons (Edit, Duplicate, Copy, Delete) work
- [ ] Hover effects on all action buttons
- [ ] Empty state displays when no forms

### ➕ Form Builder Page (`/forms/new`)
- [ ] Page animates in smoothly
- [ ] "Back to Dashboard" button works
- [ ] Field type buttons have hover effects
- [ ] Field type buttons show icons
- [ ] Clicking field type adds field with animation
- [ ] Field cards appear with fade-in animation
- [ ] Field editor inputs work correctly
- [ ] Move up/down arrows animate on hover
- [ ] Fields reorder smoothly
- [ ] Remove field button works with animation
- [ ] Banner upload works
- [ ] Banner preview displays
- [ ] Banner delete button works
- [ ] Form settings inputs work
- [ ] Date/time pickers work
- [ ] Active checkbox toggles
- [ ] "Create Form" button submits correctly
- [ ] "Cancel" button returns to dashboard
- [ ] Buttons have hover/press animations

### ✏️ Form Editor Page (`/forms/:id/edit`)
- [ ] Same checks as Form Builder
- [ ] Form data loads correctly
- [ ] Existing fields display properly
- [ ] Changes save successfully
- [ ] "Update Form" button works

### 📝 Registration Form Page (`/register/:id`) - PUBLIC
- [ ] Page loads with animations
- [ ] Floating gradient orbs animate in background
- [ ] Banner displays with gradient overlay
- [ ] Form fields render correctly
- [ ] Text inputs have glassmorphic style
- [ ] Text inputs have focus effects
- [ ] Radio buttons styled properly
- [ ] Radio button hover effects work
- [ ] Checkbox buttons styled properly
- [ ] Checkbox hover effects work
- [ ] Select dropdowns work
- [ ] File upload button works
- [ ] Required field validation works
- [ ] Error messages animate in
- [ ] Submit button has hover effect
- [ ] Submit button shows loading state
- [ ] Success state displays with animation
- [ ] Success checkmark animates
- [ ] Form closed state displays correctly
- [ ] Form not found state displays correctly

### 👥 View Registrations Page (`/forms/:id/registrations`)
- [ ] Page loads with animation
- [ ] Registration count displays
- [ ] Search bar filters registrations
- [ ] CSV download button works
- [ ] Excel download button works
- [ ] Download buttons have hover effects
- [ ] Registration cards display properly
- [ ] Registration data formatted correctly
- [ ] File links work (if any)
- [ ] Empty state shows when no registrations
- [ ] Cards have hover effects
- [ ] IP addresses display
- [ ] Timestamps format correctly

### 🧩 Components

#### Navbar
- [ ] Displays on all admin pages
- [ ] Theme toggle button works
- [ ] Theme icon changes (sun/moon)
- [ ] Button has hover animation
- [ ] Logo/title displays correctly
- [ ] Navbar has backdrop blur effect
- [ ] Navbar is sticky on scroll

#### Field Editor
- [ ] Label input works
- [ ] Placeholder input works
- [ ] Required checkbox works
- [ ] Unique checkbox works
- [ ] Field-specific options display
- [ ] Text field options work (min/max length, char type)
- [ ] File field options work (size, types)
- [ ] Select/Radio/Checkbox options work
- [ ] Advanced validation section toggles
- [ ] Regex pattern input works
- [ ] All inputs have glassmorphic styling

### 📱 Responsive Design
- [ ] Mobile (< 640px): Single column layout
- [ ] Tablet (640-1024px): 2 column layout
- [ ] Desktop (> 1024px): 3 column layout
- [ ] Forms are usable on mobile
- [ ] Buttons are tappable on mobile
- [ ] No horizontal scrolling
- [ ] Text is readable on all screen sizes
- [ ] Images scale properly

### ⚡ Performance
- [ ] Page transitions are smooth (no jank)
- [ ] Animations don't cause lag
- [ ] Hover effects are responsive
- [ ] No excessive re-renders
- [ ] Images load efficiently
- [ ] Theme toggle is instant

### ♿ Accessibility
- [ ] All interactive elements are keyboard accessible
- [ ] Focus states are visible
- [ ] Form inputs have labels
- [ ] Error messages are clear
- [ ] Color contrast is sufficient in both themes
- [ ] Icons have proper aria-labels (if needed)
- [ ] Buttons have descriptive text or titles

### 🎨 Visual Polish
- [ ] No visual glitches or flickering
- [ ] Borders are consistent
- [ ] Shadows are appropriate
- [ ] Gradients are smooth
- [ ] Text is aligned properly
- [ ] Spacing is consistent
- [ ] Colors match design system
- [ ] Rounded corners are consistent
- [ ] Backdrop blur renders correctly
- [ ] Transparency levels look good

### 🐛 Error Handling
- [ ] Form validation errors display
- [ ] API errors show toast notifications
- [ ] Loading states display during async operations
- [ ] 404 pages handled gracefully
- [ ] Network errors handled
- [ ] File upload errors clear

### 🔧 Developer Experience
- [ ] No console errors
- [ ] No console warnings
- [ ] TypeScript compiles without errors
- [ ] Linter passes with no issues
- [ ] Build completes successfully
- [ ] Hot reload works in development

## 🎬 Animation Checklist

### Entry Animations
- [ ] Pages fade in on load
- [ ] Cards slide up and fade in
- [ ] Lists have staggered entry
- [ ] Loading spinners rotate smoothly

### Hover Animations
- [ ] Cards lift on hover
- [ ] Buttons scale on hover
- [ ] Icons respond to hover
- [ ] Search bar highlights on hover
- [ ] Field type buttons glow on hover

### Press Animations
- [ ] Buttons scale down on press
- [ ] Provide haptic-like feedback
- [ ] Quick and responsive

### Transition Animations
- [ ] Theme transition is smooth
- [ ] Route changes are smooth
- [ ] Modal/dialog animations (if any)

## 🎯 Browser Testing

- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari (if on Mac)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

## 📊 Test Scenarios

### Scenario 1: Create a New Form
1. Go to dashboard
2. Click "New Form"
3. Fill in title and description
4. Upload a banner
5. Add various field types
6. Reorder fields
7. Configure field settings
8. Set dates (optional)
9. Save form
10. Verify it appears on dashboard

### Scenario 2: Submit a Registration
1. Copy form public link
2. Open in new tab (or incognito)
3. Fill out all fields
4. Upload files (if any)
5. Submit
6. Verify success message

### Scenario 3: View and Export Data
1. Go to dashboard
2. Click "View" on a form with data
3. Search registrations
4. Download CSV
5. Download Excel
6. Verify data in exports

### Scenario 4: Theme Switching
1. Start in light mode
2. Toggle to dark mode
3. Navigate to all pages
4. Toggle back to light mode
5. Refresh page
6. Verify theme persists

### Scenario 5: Mobile Experience
1. Open on mobile device
2. Navigate all pages
3. Create a form
4. Submit a registration
5. Verify all features work

## 🚨 Critical Issues to Watch For

- [ ] Theme not persisting after refresh
- [ ] Animations causing performance issues
- [ ] Text unreadable in dark/light mode
- [ ] Buttons not clickable
- [ ] Forms not submitting
- [ ] Data not loading
- [ ] Broken layouts on mobile
- [ ] Console errors
- [ ] White flash on theme toggle
- [ ] Backdrop blur not rendering

## ✅ Sign-Off

- [ ] All visual tests passed
- [ ] All functional tests passed
- [ ] All animations smooth
- [ ] Both themes work perfectly
- [ ] Responsive on all devices
- [ ] No console errors
- [ ] Build successful
- [ ] Ready for production

---

**Tester:** _________________
**Date:** _________________
**Browser/Device:** _________________
**Notes:** _________________

