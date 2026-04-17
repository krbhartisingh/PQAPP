# FloatingActionButton Component

A reusable, highly customizable Floating Action Button (FAB) component for React Native.

## 📦 Location
`padhaq/src/components/FloatingActionButton.jsx`

## 🎯 Purpose
A circular button that floats over content, typically positioned at the bottom right corner of the screen. Perfect for primary actions that should always be accessible.

---

## 📖 Usage

### Basic Usage
```javascript
import FloatingActionButton from '../components/FloatingActionButton';

<FloatingActionButton
  icon="calculate"
  onPress={() => navigation.navigate('Ganitgya')}
/>
```

### Advanced Usage
```javascript
<FloatingActionButton
  icon="add"
  onPress={handleAddPress}
  backgroundColor="#4CAF50"
  iconColor="#fff"
  size={72}
  iconSize={32}
  bottom={32}
  right={32}
/>
```

### Left Position
```javascript
<FloatingActionButton
  icon="menu"
  onPress={handleMenuPress}
  left={24}  // Positions on left side
  bottom={24}
/>
```

---

## 🎨 Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | string | `'add'` | MaterialIcons icon name |
| `onPress` | function | **required** | Function called when pressed |
| `backgroundColor` | string | `COLORS.primary` | Button background color |
| `iconColor` | string | `'#fff'` | Icon color |
| `size` | number | `64` | Button diameter (width & height) |
| `iconSize` | number | `28` | Icon size |
| `bottom` | number | `24` | Distance from bottom |
| `right` | number | `24` | Distance from right (if left not set) |
| `left` | number | `undefined` | Distance from left (overrides right) |
| `style` | object | `{}` | Additional custom styles |

---

## 🎨 Default Style

```javascript
{
  position: 'absolute',
  width: 64,
  height: 64,
  borderRadius: 32,
  backgroundColor: COLORS.primary,
  bottom: 24,
  right: 24,
  alignItems: 'center',
  justifyContent: 'center',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.3,
  shadowRadius: 8,
  elevation: 8,
  zIndex: 999,
}
```

---

## 📱 Examples

### 1. Ganitgya AI Calculator (Current Use)
```javascript
<FloatingActionButton
  icon="calculate"
  onPress={() => navigation.navigate('Ganitgya')}
/>
```

### 2. Add New Item
```javascript
<FloatingActionButton
  icon="add"
  onPress={handleAddNew}
  backgroundColor="#4CAF50"
/>
```

### 3. Camera
```javascript
<FloatingActionButton
  icon="camera-alt"
  onPress={openCamera}
  backgroundColor="#FF5722"
  size={72}
  iconSize={32}
/>
```

### 4. Edit Mode
```javascript
<FloatingActionButton
  icon="edit"
  onPress={enterEditMode}
  backgroundColor="#2196F3"
  bottom={100}  // Higher position
/>
```

### 5. Mini FAB (Secondary Action)
```javascript
<FloatingActionButton
  icon="favorite"
  onPress={handleFavorite}
  size={48}
  iconSize={20}
  bottom={100}
  right={24}
/>
```

### 6. Multiple FABs (Vertical Stack)
```javascript
<>
  {/* Primary Action */}
  <FloatingActionButton
    icon="add"
    onPress={handleAdd}
    bottom={24}
  />
  
  {/* Secondary Action */}
  <FloatingActionButton
    icon="share"
    onPress={handleShare}
    bottom={100}
    size={56}
    iconSize={24}
    backgroundColor="#9C27B0"
  />
  
  {/* Tertiary Action */}
  <FloatingActionButton
    icon="bookmark"
    onPress={handleBookmark}
    bottom={168}
    size={56}
    iconSize={24}
    backgroundColor="#FF9800"
  />
</>
```

---

## 🎨 Color Themes

### Primary (Default)
```javascript
<FloatingActionButton
  icon="calculate"
  onPress={handlePress}
  // Uses COLORS.primary
/>
```

### Success
```javascript
<FloatingActionButton
  icon="check"
  onPress={handlePress}
  backgroundColor="#4CAF50"
/>
```

### Danger
```javascript
<FloatingActionButton
  icon="delete"
  onPress={handlePress}
  backgroundColor="#F44336"
/>
```

### Warning
```javascript
<FloatingActionButton
  icon="warning"
  onPress={handlePress}
  backgroundColor="#FF9800"
/>
```

### Info
```javascript
<FloatingActionButton
  icon="info"
  onPress={handlePress}
  backgroundColor="#2196F3"
/>
```

---

## 🎯 Best Practices

### 1. **Use for Primary Actions**
```javascript
// ✅ Good - Primary action
<FloatingActionButton
  icon="add"
  onPress={createNewItem}
/>

// ❌ Bad - Secondary action (use regular button)
<FloatingActionButton
  icon="settings"
  onPress={openSettings}
/>
```

### 2. **One Primary FAB Per Screen**
```javascript
// ✅ Good - One primary FAB
<FloatingActionButton icon="add" onPress={handleAdd} />

// ❌ Bad - Multiple competing primary actions
<FloatingActionButton icon="add" bottom={24} />
<FloatingActionButton icon="edit" bottom={24} left={24} />
```

### 3. **Consistent Positioning**
```javascript
// ✅ Good - Consistent across app
bottom={24}
right={24}

// ❌ Bad - Random positions
bottom={15}
right={37}
```

### 4. **Appropriate Icons**
```javascript
// ✅ Good - Clear action icons
icon="add"       // Add new
icon="edit"      // Edit mode
icon="camera"    // Take photo
icon="save"      // Save changes

// ❌ Bad - Ambiguous icons
icon="star"      // What does this do?
icon="info"      // Not an action
```

---

## 🔧 Customization Examples

### Extended FAB (with text)
```javascript
<TouchableOpacity
  style={[styles.fabButton, { width: 'auto', paddingHorizontal: 24 }]}
  onPress={handlePress}
>
  <Icon name="add" size={24} color="#fff" />
  <Text style={{ color: '#fff', marginLeft: 8, fontWeight: 'bold' }}>
    Add New
  </Text>
</TouchableOpacity>
```

### Animated FAB
```javascript
const [fabScale] = useState(new Animated.Value(1));

const animateFAB = () => {
  Animated.sequence([
    Animated.spring(fabScale, { toValue: 0.9, useNativeDriver: true }),
    Animated.spring(fabScale, { toValue: 1, useNativeDriver: true }),
  ]).start();
};

<Animated.View style={{ transform: [{ scale: fabScale }] }}>
  <FloatingActionButton
    icon="add"
    onPress={() => {
      animateFAB();
      handlePress();
    }}
  />
</Animated.View>
```

---

## ♿ Accessibility

The component includes built-in accessibility features:
- `accessible={true}`
- `accessibilityRole="button"`
- `accessibilityLabel` based on icon name

### Custom Accessibility
```javascript
<View accessible={true} accessibilityLabel="Add new quiz">
  <FloatingActionButton
    icon="add"
    onPress={handleAddQuiz}
  />
</View>
```

---

## 📱 Platform Considerations

- **iOS**: Uses `shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius`
- **Android**: Uses `elevation`
- Both are included by default for cross-platform consistency

---

## 🎨 Visual States

### Normal
```javascript
activeOpacity={0.8}  // Default press opacity
```

### Disabled
```javascript
<FloatingActionButton
  icon="add"
  onPress={handlePress}
  style={{ opacity: 0.5 }}
  disabled={isProcessing}
/>
```

---

## 🚀 Future Enhancements

Possible future improvements:
- [ ] Built-in badge support (notification count)
- [ ] Expandable FAB menu (speed dial)
- [ ] Animation presets
- [ ] Haptic feedback on press
- [ ] Long press actions
- [ ] Drag to reposition

---

## 📦 Dependencies

- `react-native` (View, TouchableOpacity, StyleSheet)
- `react-native-vector-icons/MaterialIcons`
- `COLORS` theme constants

---

## ✅ Current Usage in App

### Camera Screen
```javascript
import FloatingActionButton from '../FloatingActionButton';

<FloatingActionButton
  icon="calculate"
  onPress={() => navigation.navigate('Ganitgya')}
/>
```

This FAB allows users to quickly access the Ganitgya AI math solver from the camera screen.

---

**Created**: Dec 2024  
**Status**: ✅ Production Ready  
**Reusable**: ✅ Yes  
**Tested**: ✅ No Lint Errors

