# UI Components Reference

This document provides a quick reference for all UI components in the scrapbook builder application.

## Base Components (ui/)

### GlassPanel
Glassmorphism panel with backdrop blur and transparency.

```tsx
<GlassPanel 
  blur="md"           // 'sm' | 'md' | 'lg' | 'xl'
  opacity={20}        // 0-100
  border={true}       // Show border
  shadow={true}       // Show shadow
  rounded="lg"        // 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
>
  Content
</GlassPanel>
```

### Button
Button with hover glow effects and loading state.

```tsx
<Button
  variant="primary"   // 'primary' | 'secondary' | 'ghost' | 'danger'
  size="md"          // 'sm' | 'md' | 'lg'
  glow={true}        // Enable glow effect
  loading={false}    // Show loading spinner
  icon={<Icon />}    // Optional icon
  onClick={handleClick}
>
  Click Me
</Button>
```

### Input
Input field with focus animations and validation.

```tsx
<Input
  label="Email"
  error="Invalid email"
  helperText="Enter your email"
  icon={<EmailIcon />}
  fullWidth={true}
  placeholder="email@example.com"
/>
```

### Textarea
Textarea with focus animations and validation.

```tsx
<Textarea
  label="Description"
  error="Too short"
  helperText="Min 10 characters"
  fullWidth={true}
  resize="vertical"  // 'none' | 'vertical' | 'horizontal' | 'both'
  rows={4}
/>
```

### Modal
Modal with smooth enter/exit animations.

```tsx
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Modal Title"
  size="md"                    // 'sm' | 'md' | 'lg' | 'xl' | 'full'
  closeOnOverlayClick={true}
  showCloseButton={true}
>
  Modal content
</Modal>
```

### Tooltip
Tooltip for contextual help.

```tsx
<Tooltip 
  content="Helpful text"
  position="top"      // 'top' | 'bottom' | 'left' | 'right'
  delay={200}         // ms
>
  <button>Hover me</button>
</Tooltip>
```

### LoadingSpinner
Animated loading spinner.

```tsx
<LoadingSpinner
  size="md"          // 'sm' | 'md' | 'lg' | 'xl'
  color="primary"    // 'primary' | 'white' | 'gray'
  text="Loading..."
  fullScreen={false}
/>
```

### ProgressBar
Progress bar for uploads and exports.

```tsx
<ProgressBar
  progress={75}           // 0-100
  label="Uploading..."
  showPercentage={true}
  size="md"              // 'sm' | 'md' | 'lg'
  color="primary"        // 'primary' | 'success' | 'warning' | 'danger'
  animated={true}
  striped={false}
/>
```

### StatusBadge
Badge for save/sync status.

```tsx
<StatusBadge
  status="synced"    // 'saved' | 'saving' | 'synced' | 'syncing' | 'pending' | 'error' | 'offline'
  text="Custom text"
  showIcon={true}
  size="sm"          // 'sm' | 'md' | 'lg'
/>
```

### Toast
Toast notification system.

```tsx
// In your app root:
<ToastProvider>
  <App />
</ToastProvider>

// In components:
const { showToast } = useToast();

showToast('Success!', 'success', 3000);
showToast('Error occurred', 'error');
showToast('Warning message', 'warning');
showToast('Info message', 'info');
```

## Layout Components (layout/)

### MainLayout
Main application layout with sidebars and toolbar.

```tsx
<MainLayout
  leftSidebar={<PageThumbnails />}
  rightSidebar={<StyleEditor />}
  toolbar={<MainToolbar />}
>
  <Canvas />
</MainLayout>
```

### Sidebar
Collapsible sidebar component.

```tsx
<Sidebar
  title="Pages"
  position="left"           // 'left' | 'right'
  collapsible={true}
  defaultCollapsed={false}
>
  Sidebar content
</Sidebar>
```

### Toolbar
Toolbar with icon buttons.

```tsx
<Toolbar>
  <ToolbarGroup>
    <ToolbarButton
      icon={<Icon />}
      label="Upload"
      onClick={handleUpload}
      active={false}
      disabled={false}
      badge={5}
    />
    <ToolbarDivider />
    <ToolbarButton
      icon={<Icon />}
      label="Export"
      onClick={handleExport}
    />
  </ToolbarGroup>
</Toolbar>
```

## Design System

### Colors
- Primary: `primary-50` to `primary-900` (blue)
- Pastel: `pastel-pink`, `pastel-blue`, `pastel-purple`, `pastel-green`, `pastel-yellow`

### Animations
- `animate-glow`: Glow effect
- `animate-float`: Floating effect
- `animate-spin`: Spinning loader
- `animate-pulse`: Pulsing effect

### Glassmorphism
All components use glassmorphism design with:
- Backdrop blur
- Semi-transparent backgrounds
- Subtle borders (white/20)
- Soft shadows

### Transitions
- Duration: 200ms for interactions, 300ms for state changes
- Easing: ease-out for most transitions
- Hover effects: scale-105, shadow-lg
- Active effects: scale-95

## Usage Examples

### Form with validation
```tsx
<form onSubmit={handleSubmit}>
  <Input
    label="Project Name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    error={errors.name}
    fullWidth
  />
  <Textarea
    label="Description"
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    fullWidth
    rows={4}
  />
  <Button type="submit" variant="primary" glow>
    Create Project
  </Button>
</form>
```

### Upload with progress
```tsx
const [progress, setProgress] = useState(0);

<GlassPanel>
  <ProgressBar
    progress={progress}
    label="Uploading image..."
    showPercentage
    color="primary"
    animated
  />
</GlassPanel>
```

### Status indicator
```tsx
const { saveStatus, syncStatus } = useProjectPersistence();

<div className="flex gap-2">
  <StatusBadge status={saveStatus} />
  <StatusBadge status={syncStatus} />
</div>
```

### Confirmation modal
```tsx
const [isOpen, setIsOpen] = useState(false);

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Delete Project"
  size="sm"
>
  <p>Are you sure you want to delete this project?</p>
  <div className="flex gap-2 mt-4">
    <Button variant="ghost" onClick={() => setIsOpen(false)}>
      Cancel
    </Button>
    <Button variant="danger" onClick={handleDelete}>
      Delete
    </Button>
  </div>
</Modal>
```
