# CrowdHealth Member Portal - Design Guidelines

## Color Scheme

### Primary Colors

#### Brand Orange
- **Color**: `#FF6B35` / `hsl(14 100% 60%)`
- **CSS Variable**: `--primary`
- **Usage**: 
  - Primary CTA buttons
  - Key actions and interactive elements
  - Brand accents and highlights
  - Active states in navigation
  - Important notifications
  - Focus states

#### Dark Navy
- **Color**: `#1A1F36` / `hsl(225 45% 16%)`
- **CSS Variable**: `--foreground`
- **Usage**:
  - Primary text and headings (H1, H2, H3)
  - Navigation text
  - Main content text
  - Important labels

#### White
- **Color**: `#FFFFFF` / `hsl(0 0% 100%)`
- **CSS Variable**: `--background`
- **Usage**:
  - Main backgrounds
  - Card backgrounds
  - Text on dark/colored backgrounds
  - Clean spacing and separation

### Secondary Colors

#### Light Gray Background
- **Color**: `#F7F9FC` / `hsl(214 36% 97%)`
- **CSS Variable**: `--muted`
- **Usage**:
  - Alternate section backgrounds
  - Sidebar background
  - Subtle card backgrounds
  - Secondary panels
  - Hover states

#### Medium Gray Text
- **Color**: `#6B7280` / `hsl(220 9% 46%)`
- **CSS Variable**: `--muted-foreground`
- **Usage**:
  - Secondary text
  - Descriptions and helper text
  - Less prominent information
  - Placeholder text

#### Accent Teal
- **Color**: `#06B6D4` / `hsl(187 94% 43%)`
- **CSS Variable**: `--accent` / `--secondary`
- **Usage**:
  - Secondary buttons
  - Links and hyperlinks
  - Informational highlights
  - Hover states for links
  - Alternative CTAs

### Utility Colors

#### Success Green
- **Color**: `#10B981` / `hsl(142 76% 36%)`
- **Usage**:
  - Success messages and toasts
  - Positive metrics and indicators
  - Completed states
  - Confirmation actions

#### Error Red
- **Color**: `#EF4444` / `hsl(0 84% 60%)`
- **CSS Variable**: `--destructive`
- **Usage**:
  - Error messages
  - Warning states
  - Destructive actions
  - Form validation errors

#### Border Gray
- **Color**: `#E5E7EB` / `hsl(220 13% 91%)`
- **CSS Variable**: `--border`
- **Usage**:
  - Card borders
  - Dividers
  - Input borders
  - Subtle separators

## Typography

### Font Family
- **Primary**: Inter, system-ui, -apple-system, sans-serif
- Use for all body text and interface elements

### Text Hierarchy

#### Headings
- **H1**: `text-3xl md:text-4xl font-bold text-foreground` (Dark Navy #1A1F36)
- **H2**: `text-2xl md:text-3xl font-bold text-foreground`
- **H3**: `text-xl font-semibold text-foreground`
- **H4**: `text-lg font-medium text-foreground`

#### Body Text
- **Primary**: `text-base text-foreground` (Dark Navy)
- **Secondary**: `text-sm text-muted-foreground` (Medium Gray)
- **Small**: `text-xs text-muted-foreground`

#### Links
- **Default**: `text-accent hover:text-primary` (Teal → Orange on hover)
- **Underline**: Use sparingly, only when needed for clarity

## Button Styles

### Primary Button
```tsx
className="bg-primary hover:bg-primary/90 text-primary-foreground"
```
- Background: Orange (#FF6B35)
- Text: White
- Hover: Darken by 10%
- Use for: Main CTAs, submit actions, important actions

### Secondary Button
```tsx
className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
```
- Background: Teal (#06B6D4)
- Text: White
- Hover: Darken by 10%
- Use for: Alternative actions, less prominent CTAs

### Outline Button
```tsx
className="border border-primary text-primary hover:bg-primary hover:text-white"
```
- Border: Orange
- Text: Orange
- Hover: Fill with orange background, white text
- Use for: Tertiary actions, cancel buttons

### Ghost Button
```tsx
className="text-muted-foreground hover:text-foreground hover:bg-muted"
```
- Use for: Minimal actions, navigation items

## Layout & Spacing

### Container Widths
- **Maximum width**: `max-w-7xl` (1280px)
- **Content width**: `max-w-4xl` (896px) for reading content
- **Card layouts**: `max-w-6xl` (1152px)

### Spacing Scale
- **xs**: `p-2` / `gap-2` (8px)
- **sm**: `p-4` / `gap-4` (16px)
- **md**: `p-6` / `gap-6` (24px)
- **lg**: `p-8` / `gap-8` (32px)
- **xl**: `p-12` / `gap-12` (48px)

### Backgrounds

#### Main Background
- Color: White (#FFFFFF)
- Use: `bg-background`

#### Sidebar/Navigation
- Color: Light Gray (#F7F9FC)
- Use: `bg-muted` or `bg-sidebar`
- Text: Dark Navy
- Active state: Orange accent

#### Cards
- Background: White
- Border: Light Gray (#E5E7EB)
- Shadow: `shadow-sm` for subtle elevation
- Use: `bg-card border border-border`

## Component Guidelines

### Navigation
- Background: Light Gray (`bg-muted`)
- Text: Dark Navy (`text-foreground`)
- Active/Hover: Orange accent (`text-primary bg-primary/10`)
- Icons: Match text color

### Forms
- **Labels**: `text-sm font-medium text-foreground`
- **Inputs**: `border-input bg-background text-foreground`
- **Focus**: Orange ring (`ring-primary`)
- **Placeholder**: Medium Gray (`placeholder:text-muted-foreground`)
- **Error state**: Red border and text

### Cards
- **Background**: White
- **Border**: `border-border`
- **Padding**: `p-6` to `p-8`
- **Hover**: Subtle shadow increase
- **Shadow**: `shadow-sm`

### Badges/Tags
- **Default**: `bg-muted text-muted-foreground`
- **Primary**: `bg-primary text-primary-foreground`
- **Success**: `bg-green-100 text-green-800`
- **Warning**: `bg-red-100 text-red-800`

### Digital Cards (Membership/Drug Cards)
- Use gradient backgrounds
- Primary card: `from-primary to-orange-700`
- Secondary card: `from-accent to-teal-700`
- Text: White
- Include subtle shadows and rounded corners

## Accessibility

### Contrast Ratios
- Ensure minimum 4.5:1 contrast for normal text
- Ensure minimum 3:1 contrast for large text (18pt+)
- Orange (#FF6B35) on white meets WCAG AA standards
- Dark Navy (#1A1F36) on white exceeds WCAG AAA standards

### Focus States
- Always use visible focus indicators
- Primary focus: Orange ring (`ring-2 ring-primary`)
- Offset: `ring-offset-2`

### Interactive Elements
- Minimum touch target: 44x44px
- Clear hover/active states
- Descriptive button text (avoid "Click here")

## Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Mobile Considerations
- Bottom navigation bar for mobile
- Sidebar hidden on mobile
- Stack columns on small screens
- Increase touch target sizes
- Simplify complex layouts

## Best Practices

1. **Consistency**: Use design tokens (CSS variables) for all colors
2. **Hierarchy**: Maintain clear visual hierarchy with size and color
3. **Whitespace**: Don't be afraid of whitespace - it improves readability
4. **Icons**: Use Lucide React icons consistently throughout
5. **Loading States**: Always show loading indicators for async actions
6. **Error Handling**: Provide clear, actionable error messages
7. **Success Feedback**: Confirm user actions with toasts/messages
8. **Form Validation**: Validate inline and on submit
9. **Mobile First**: Design for mobile, enhance for desktop
10. **Accessibility**: Always include proper ARIA labels and semantic HTML

## Example Implementations

### Hero Section
```tsx
<section className="bg-gradient-to-r from-primary to-orange-700 text-white py-20">
  <h1 className="text-4xl md:text-5xl font-bold mb-6">
    Welcome to MemberPortal
  </h1>
  <p className="text-xl text-white/90 mb-8">
    Manage your membership with ease
  </p>
  <Button className="bg-white text-primary hover:bg-gray-100">
    Get Started
  </Button>
</section>
```

### Feature Card
```tsx
<Card className="border-border shadow-sm hover:shadow-md transition-shadow">
  <CardContent className="p-6">
    <div className="text-primary mb-4">
      <Icon className="h-8 w-8" />
    </div>
    <h3 className="text-lg font-semibold text-foreground mb-2">
      Feature Title
    </h3>
    <p className="text-sm text-muted-foreground">
      Feature description goes here
    </p>
  </CardContent>
</Card>
```

### Navigation Item
```tsx
<Button
  variant="ghost"
  className={`w-full justify-start ${
    isActive
      ? 'text-primary bg-primary/10'
      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
  }`}
>
  <Icon className="mr-3 h-4 w-4" />
  Navigation Item
</Button>
```
