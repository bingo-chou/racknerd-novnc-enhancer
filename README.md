# RackNerd noVNC Enhancer

English | [中文](./README_ZH.md)

A Chrome/Edge browser extension that enhances RackNerd noVNC console with improved clipboard paste and mouse wheel scrolling features.

## ✨ Features

### 🎯 Core Features

- **🖱️ Right-Click Paste in Terminal Area**: Paste text directly by right-clicking in the noVNC terminal display area (canvas)
- **📋 Paste Confirmation Dialog**: Preview content and character count before pasting, with the option to cancel
- **✏️ Content Editing**: Edit the pasted content before sending it to the terminal
- **⚙️ Auto Paste Configuration**: Choose whether to show confirmation dialog or paste directly
- **🎯 Wheel Scrolling Fix**: Fix the issue where mouse wheel scrolling doesn't work in terminal area
- **⚡ Character-by-Character Sending**: Directly calls noVNC's sendString function, supporting uppercase, lowercase, and special characters
- **↩️ Newline Support**: Correctly handles newline characters (\n, \r)
- **💬 Operation Feedback**: Real-time notifications for paste success/failure

### 🎨 User Experience

- Beautiful confirmation dialog and notification animations
- Right-click paste works in terminal area
- Mouse wheel scrolling works in terminal area
- Does not interfere with noVNC's normal mouse/keyboard operations
- Configuration automatically syncs to your Chrome account

## 📦 Installation

### Local Installation (Developer Mode)

1. **Download Extension Files**
   - Clone or download this repository to your local machine

2. **Open Browser Extensions Page**
   - Chrome: Visit `chrome://extensions/`
   - Edge: Visit `edge://extensions/`

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load Extension**
   - Click "Load unpacked"
   - Select the `racknerd-novnc` folder

5. **Done**
   - The extension icon will appear in the browser toolbar

## 🚀 Usage Guide

### Right-Click Paste

1. Copy the text you want to paste locally (e.g., commands, configurations)
2. Open RackNerd's noVNC console
3. **Right-click anywhere in the terminal display area** (the black terminal part)
4. Review the content preview in the confirmation dialog
5. **Edit the content if needed**
6. Click "Confirm Paste", content will be sent to the remote server character by character ✨

### Configure Auto Paste

1. Click the extension icon in the browser toolbar
2. In the popup window, toggle the "Auto Paste" switch
3. **When enabled**: Right-click pastes directly without confirmation dialog
4. **When disabled**: Shows confirmation dialog on each right-click (default)

### Wheel Scrolling

- Use mouse wheel in the terminal display area
- Scroll up and down to view history output

## 🔧 Technical Details

### How It Works

The extension implements functionality through:

1. **Dual-World Architecture**
   - MAIN world script: Hijacks canvas contextmenu and wheel events
   - Isolated world script: Reads clipboard, shows dialogs, saves configuration

2. **Event Hijacking**
   - Intercepts contextmenu event in capture phase (before noVNC)
   - Also intercepts wheel/mousewheel events and manually scrolls the page

3. **Text Sending**
   - Directly calls page's `window.sendString()` function
   - Enhanced version correctly handles newlines using XK_Return keycode
   - Supports uppercase, lowercase, special characters, spaces, etc.

### Permissions

- `clipboardRead`: Read system clipboard content
- `storage`: Save user configuration (auto paste toggle)

## 🌐 Internationalization

The extension supports:
- **English** (default for unsupported languages)
- **Chinese (Simplified)**

The interface language automatically matches your browser's language setting.

## 🛡️ Security

- ✅ Clipboard content is only read when user right-clicks
- ✅ Shows confirmation dialog, user can preview and cancel
- ✅ Only works on RackNerd domains
- ✅ Does not collect or upload any data
- ✅ Runs completely locally

## ⚠️ Known Limitations

1. **Non-ASCII Characters Not Supported**: Due to VNC protocol limitations, the extension can only paste ASCII characters (English letters, numbers, punctuation). Chinese, Japanese, and other non-ASCII characters cannot be pasted correctly. For non-ASCII input, please use the server-side input method or noVNC's built-in paste function.
2. **Limited Special Character Support**: Depends on noVNC's sendKey implementation. Some special characters may not paste correctly.
3. **Initialization Delay**: After page load, wait 2-3 seconds for canvas to fully initialize.
4. **Text Only**: Does not support pasting files or images.

## ❓ FAQ

### Q: Why doesn't right-click respond?

**A:** Please ensure:
1. noVNC console is successfully connected
2. Right-clicking in the **terminal display area** (black part), not on the sides
3. Page has fully loaded (wait 2-3 seconds)
4. Browser has granted clipboard read permission

### Q: How to disable paste confirmation dialog?

**A:** Click the extension icon and enable the "Auto Paste" toggle in the popup window.

### Q: Which browsers are supported?

**A:** 
- ✅ Chrome (recommended)
- ✅ Microsoft Edge
- ✅ Other Chromium-based browsers

### Q: Why are some special characters pasted incorrectly?

**A:** This depends on noVNC's `sendString` function implementation. Most ASCII characters and common special characters are supported.

### Q: Why don't newlines work?

**A:** The extension now correctly handles newlines by sending the proper XK_Return keycode. If you still experience issues, please report them.

## 🔄 Version History

### v1.0.0 (2024-12-24)

- ✨ Implement right-click paste in terminal area
- ✨ Add paste confirmation dialog with content editing
- ⚙️ Add auto paste configuration option
- 🐛 Fix mouse wheel scrolling issue in terminal area
- ↩️ Fix newline character handling
- 🌐 Add internationalization support (English & Chinese)
- 🎨 Optimize user interface and operation feedback

## 📄 License

MIT License

**Note**: This extension is only for enhancing the RackNerd noVNC user experience. Please comply with RackNerd's terms of service.
