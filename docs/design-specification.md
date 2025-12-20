# SecureChat v2 - Design Specification Document

## Project Overview
SecureChat v2 is an end-to-end encrypted messaging application built with Next.js 16, featuring a minimalist, modern UI design using Hero UI components and Tailwind CSS.

---

## Design Philosophy

### Core Principles
1. **Minimalism First** - Clean, uncluttered interfaces with purposeful whitespace
2. **Security-Focused** - Visual indicators for encryption status and secure actions
3. **Accessibility** - WCAG 2.1 AA compliant, keyboard navigation, screen reader support
4. **Performance** - Lightweight animations, optimized assets, fast interactions
5. **Mobile-First** - Responsive design that scales seamlessly across devices

---

## Color Palette

### Primary Colors
```css
--primary-50: #f0f9ff;
--primary-100: #e0f2fe;
--primary-200: #bae6fd;
--primary-300: #7dd3fc;
--primary-400: #38bdf8;
--primary-500: #0ea5e9;  /* Main brand color */
--primary-600: #0284c7;
--primary-700: #0369a1;
--primary-800: #075985;
--primary-900: #0c4a6e;
```

### Neutral/Gray Scale
```css
--gray-50: #fafafa;
--gray-100: #f4f4f5;
--gray-200: #e4e4e7;
--gray-300: #d4d4d8;
--gray-400: #a1a1aa;
--gray-500: #71717a;
--gray-600: #52525b;
--gray-700: #3f3f46;
--gray-800: #27272a;
--gray-900: #18181b;
```

### Semantic Colors
```css
--success: #10b981;
--warning: #f59e0b;
--error: #ef4444;
--info: #3b82f6;
```

### Dark Mode
```css
--dark-bg-primary: #09090b;
--dark-bg-secondary: #18181b;
--dark-bg-tertiary: #27272a;
--dark-border: #3f3f46;
--dark-text-primary: #fafafa;
--dark-text-secondary: #a1a1aa;
```

---

## Typography

### Font Families

#### Primary Font (Body & UI)
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```
- **Usage**: Body text, buttons, inputs, general UI elements
- **Weights**: 400 (Regular), 500 (Medium), 600 (Semibold), 700 (Bold)
- **Installation**: Via Google Fonts or self-hosted

#### Display Font (Headings)
```css
font-family: 'Geist', 'Inter', sans-serif;
```
- **Usage**: Headings, hero sections, emphasis text
- **Weights**: 500 (Medium), 600 (Semibold), 700 (Bold), 800 (Extrabold)
- **Installation**: Self-hosted via Vercel

#### Monospace Font (Code & Keys)
```css
font-family: 'JetBrains Mono', 'Fira Code', 'Consolas', monospace;
```
- **Usage**: Encryption keys, technical data, code snippets
- **Weights**: 400 (Regular), 500 (Medium)
- **Installation**: Via Google Fonts

### Font Scale (Tailwind Classes)
```
text-xs: 12px / 16px
text-sm: 14px / 20px
text-base: 16px / 24px
text-lg: 18px / 28px
text-xl: 20px / 28px
text-2xl: 24px / 32px
text-3xl: 30px / 36px
text-4xl: 36px / 40px
text-5xl: 48px / 1
```

### Custom Font Configuration
```typescript
// next.config.ts - Add font optimization
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    optimizeFonts: true,
  },
};
```

```css
/* globals.css - Font loading */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap');
```

---

## Component Design System

### Hero UI Components
**Installation**: `npm install @heroui/react framer-motion`

#### Core Components Used
1. **Button** - Primary, secondary, ghost, icon variants
2. **Input** - Text, password, search with validation states
3. **Card** - Chat cards, message containers
4. **Avatar** - User profile pictures with online status
5. **Modal** - Dialogs, confirmations, key management
6. **Dropdown** - Menu options, settings
7. **Badge** - Notification counts, status indicators
8. **Skeleton** - Loading states
9. **Tooltip** - Helper text, icon explanations
10. **Tabs** - Navigation between chat sections

---

## Page Layouts

### 1. Authentication Screen (`/`)
```
┌─────────────────────────────────────┐
│                                     │
│          [LOGO/APP NAME]            │
│                                     │
│   ┌──────────────────────────┐    │
│   │                          │    │
│   │   Login/Signup Form      │    │
│   │   - Email Input          │    │
│   │   - Password Input       │    │
│   │   - [Sign In Button]     │    │
│   │   - [Google Auth]        │    │
│   │                          │    │
│   └──────────────────────────┘    │
│                                     │
│     "End-to-End Encrypted Chat"    │
│                                     │
└─────────────────────────────────────┘
```

**Design Specs:**
- Centered card layout (max-width: 400px)
- Gradient background (subtle, primary colors)
- Glass-morphism card effect
- Smooth transitions for form validation
- Lock icon with pulse animation for encryption indicator

### 2. Main Chat Interface (`/chat`)
```
┌──────────────────────────────────────────────────────────┐
│ [☰] SecureChat          [Search] [Profile] [Settings]   │
├───────────┬──────────────────────────────────────────────┤
│           │  Chat with @username              [...menu]  │
│  Chats    ├──────────────────────────────────────────────┤
│  List     │                                               │
│           │  ┌──────────────────────────────┐           │
│ ┌───────┐ │  │ Received Message             │           │
│ │ Chat1 │ │  └──────────────────────────────┘           │
│ └───────┘ │                  ┌──────────────────────────┐│
│           │                  │ Sent Message             ││
│ ┌───────┐ │                  └──────────────────────────┘│
│ │ Chat2 │ │                                               │
│ └───────┘ │  ┌──────────────────────────────┐           │
│           │  │ Received Message             │           │
│ ┌───────┐ │  └──────────────────────────────┘           │
│ │ Chat3 │ │                                               │
│ └───────┘ ├──────────────────────────────────────────────┤
│           │ [📎] [Type a message...] [🔒] [Send]        │
└───────────┴──────────────────────────────────────────────┘
```

**Layout Specifications:**
- **Sidebar**: 280px fixed width on desktop, collapsible on mobile
- **Chat Window**: Flex-grow to fill remaining space
- **Message Input**: 60px fixed height
- **Header**: 64px fixed height

**Responsive Breakpoints:**
- Mobile: < 768px (Single column, slide-out sidebar)
- Tablet: 768px - 1024px (Reduced sidebar width)
- Desktop: > 1024px (Full layout)

---

## Component Specifications

### Chat Sidebar

```tsx
// Component Structure
<aside className="w-72 border-r border-gray-200 dark:border-gray-800">
  <header className="p-4 border-b">
    <SearchInput />
    <NewChatButton />
  </header>
  
  <nav className="overflow-y-auto h-[calc(100vh-128px)]">
    <ChatList>
      <ChatCard active={boolean} />
    </ChatList>
  </nav>
</aside>
```

**ChatCard Component:**
- Height: 72px
- Padding: 12px 16px
- Avatar: 48px circle
- Hover state: Background transition (200ms)
- Active state: Primary color accent (left border 3px)
- Unread badge: Top-right corner, primary color
- Last message preview: 1 line truncate, gray-500

### Message Bubbles

**Sent Messages (Right-aligned):**
```tsx
<div className="flex justify-end mb-4">
  <div className="max-w-[70%] bg-primary-500 text-white rounded-2xl rounded-tr-sm px-4 py-3">
    <p className="text-sm">Message content</p>
    <span className="text-xs opacity-70">12:34 PM ✓✓</span>
  </div>
</div>
```

**Received Messages (Left-aligned):**
```tsx
<div className="flex justify-start mb-4">
  <Avatar size="sm" className="mr-2" />
  <div className="max-w-[70%] bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
    <p className="text-sm">Message content</p>
    <span className="text-xs text-gray-500">12:34 PM</span>
  </div>
</div>
```

**Styling:**
- Border radius: 16px (2xl) with cut corner on sender side
- Max width: 70% of container
- Padding: 12px 16px
- Font size: 14px (text-sm)
- Timestamp: 12px (text-xs), opacity 70%
- Sent indicator: Checkmarks (✓ sent, ✓✓ delivered, ✓✓ read in primary color)

### Message Input Bar

```tsx
<div className="flex items-center gap-2 p-4 border-t border-gray-200 dark:border-gray-800">
  <Button isIconOnly variant="light" size="sm">
    <AttachmentIcon />
  </Button>
  
  <Input
    placeholder="Type a message..."
    variant="bordered"
    size="lg"
    className="flex-1"
  />
  
  <Badge content="🔒" color="success" size="sm">
    <Button color="primary" isIconOnly>
      <SendIcon />
    </Button>
  </Badge>
</div>
```

**Specifications:**
- Height: 60px
- Input grows to fill space
- Encryption indicator always visible
- Send button: Primary color, disabled when empty
- File attachment: Opens file picker (10MB limit)

### Encryption Key Manager Modal

```tsx
<Modal size="2xl" backdrop="blur">
  <ModalContent>
    <ModalHeader>
      <h3>🔐 Encryption Key Manager</h3>
    </ModalHeader>
    
    <ModalBody>
      <Card variant="bordered">
        <CardBody>
          <p className="font-mono text-xs break-all bg-gray-100 p-3 rounded">
            {publicKey}
          </p>
        </CardBody>
      </Card>
      
      <div className="space-y-4">
        <Button>Export Keys</Button>
        <Button color="danger" variant="ghost">
          Reset Keys
        </Button>
      </div>
    </ModalBody>
  </ModalContent>
</Modal>
```

---

## Animations & Interactions

### Transition Timing
```css
--transition-fast: 150ms;
--transition-base: 200ms;
--transition-slow: 300ms;
--transition-slowest: 500ms;
```

### Micro-interactions
1. **Button Hover**: Scale 1.02, shadow-lg (150ms)
2. **Card Hover**: Shadow-md, border-primary-300 (200ms)
3. **Message Send**: Slide up + fade in (300ms)
4. **Chat Select**: Slide right highlight (200ms)
5. **Modal Open**: Fade + scale from 0.95 (300ms)
6. **Loading States**: Skeleton pulse animation

### Loading States
- Use Hero UI Skeleton components
- Pulse animation for placeholders
- Spinner for button loading states
- Progress bar for file uploads

---

## Dark Mode Implementation

### Toggle Strategy
```tsx
// Use next-themes
import { ThemeProvider } from 'next-themes';

<ThemeProvider attribute="class" defaultTheme="system">
  {children}
</ThemeProvider>
```

### Color Adjustments
- Backgrounds: Near-black (#09090b) not pure black
- Text: Off-white (#fafafa) for primary, gray-400 for secondary
- Borders: Subtle gray-800
- Shadows: Reduce opacity, use dark overlays
- Images: Slight opacity reduction (90%)

---

## Icon System

### Primary Icon Library
**Lucide React**: `npm install lucide-react`

**Commonly Used Icons:**
- `MessageSquare` - Chat/messaging
- `Lock` - Encryption indicator
- `Send` - Send message
- `Paperclip` - Attachments
- `Settings` - Configuration
- `Search` - Search functionality
- `User` - Profile/account
- `MoreVertical` - More options
- `Check`, `CheckCheck` - Message status
- `Shield` - Security features

**Icon Sizing:**
- Small: 16px (w-4 h-4)
- Medium: 20px (w-5 h-5)
- Large: 24px (w-6 h-6)

---

## Spacing System (Tailwind)

```
p-1: 4px
p-2: 8px
p-3: 12px
p-4: 16px
p-6: 24px
p-8: 32px
p-12: 48px
p-16: 64px
```

**Component Spacing Guidelines:**
- Card padding: p-4 to p-6
- Modal padding: p-6
- Section gaps: gap-4 to gap-8
- List item spacing: mb-2 to mb-4

---

## Accessibility Features

### Keyboard Navigation
- Tab index for all interactive elements
- Focus visible outlines (ring-2 ring-primary-500)
- Escape to close modals
- Enter to submit forms/send messages
- Arrow keys for chat list navigation

### Screen Reader Support
- ARIA labels on all icons
- ARIA live regions for new messages
- Semantic HTML (nav, main, aside, article)
- Alt text for images/avatars

### Focus Management
- Focus trap in modals
- Focus return after modal close
- Skip to main content link

---

## Image & Media Guidelines

### Avatar Images
- Size: 40px (default), 32px (small), 48px (large)
- Border radius: full (circle)
- Fallback: User initials on gradient background
- Loading: Skeleton circle

### File Attachments
- Max size: 10MB
- Supported: JPEG, PNG, GIF, PDF
- Preview: Thumbnail with file info
- Encrypted before upload

### Logo
- Light version for dark backgrounds
- Dark version for light backgrounds
- SVG format for scalability
- Sizes: 32px (mobile), 40px (desktop)

---

## Performance Optimizations

### Image Optimization
- Use Next.js Image component
- Lazy loading for chat history
- WebP format with fallbacks
- Responsive image sizes

### Code Splitting
- Dynamic imports for heavy components
- Route-based splitting (default Next.js)
- Lazy load modals and dropdowns

### Caching Strategy
- SWR for chat/message data
- LocalStorage for encryption keys
- SessionStorage for UI state

---

## Implementation Checklist

### Phase 1: Setup & Configuration
- [ ] Install Hero UI: `npm install @heroui/react framer-motion`
- [ ] Configure Tailwind for Hero UI
- [ ] Add custom fonts (Inter, Geist, JetBrains Mono)
- [ ] Setup dark mode with next-themes
- [ ] Install Lucide icons

### Phase 2: Core Components
- [ ] Auth screen with glass-morphism
- [ ] Chat sidebar with search
- [ ] Chat window layout
- [ ] Message bubbles (sent/received)
- [ ] Message input with encryption indicator
- [ ] Avatar component with online status

### Phase 3: Advanced Features
- [ ] Key manager modal
- [ ] File attachment preview
- [ ] Typing indicators
- [ ] Notification badges
- [ ] Settings panel
- [ ] User profile modal

### Phase 4: Polish
- [ ] Animation refinements
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Responsive testing
- [ ] Dark mode refinement

---

## Design Resources

### Figma/Design Files
- Component library (to be created)
- Color palette swatches
- Typography scale
- Spacing system

### Reference Sites
- Hero UI Documentation: https://www.heroui.com
- Tailwind CSS: https://tailwindcss.com
- Vercel Design: https://vercel.com/design

---

## Version History
- **v1.0** - Initial design specification (Dec 2025)
- Future updates will be documented here

---

*This specification is a living document and will be updated as the project evolves.*
