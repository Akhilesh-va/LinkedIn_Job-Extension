# LinkedIn Job Search Extension

A powerful Chrome extension that streamlines LinkedIn job searching by allowing you to search for jobs by topic with advanced filtering options right from your browser toolbar.

## Features

🔍 **Quick Job Search**: Search LinkedIn jobs by keywords/topics instantly  
📍 **Location Filtering**: Add location preferences to your searches  
🎯 **Experience Level Filtering**: Filter by experience levels (Internship to Executive)  
🏠 **Remote Work Filter**: Focus on remote-only positions  
💾 **Search History**: Automatically saves your recent searches  
⚡ **Smart Integration**: Works seamlessly with LinkedIn's interface  
🖱️ **Context Menu**: Right-click any text to search it as job keywords  
📱 **Responsive UI**: Beautiful, LinkedIn-themed popup interface  

## Installation

### Method 1: Load Unpacked Extension (Developer Mode)

1. **Download the Extension**:
   ```bash
   git clone <repository-url>
   # OR download and extract the ZIP file
   ```

2. **Open Chrome Extensions Page**:
   - Open Google Chrome
   - Navigate to `chrome://extensions/`
   - OR click Menu (⋮) → More tools → Extensions

3. **Enable Developer Mode**:
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**:
   - Click "Load unpacked" button
   - Navigate to the `linkedin-job-search-extension` folder
   - Click "Select Folder"

5. **Pin the Extension** (Optional):
   - Click the puzzle piece icon (🧩) in the Chrome toolbar
   - Click the pin icon (📌) next to "LinkedIn Job Search Assistant"

### Method 2: Generate Proper Icons (Recommended)

For better visual appearance:

1. **Generate PNG Icons**:
   - Open `generate-icons.html` in your browser
   - Click "Generate Icons" button
   - Download all icon files (icon16.png, icon32.png, icon48.png, icon128.png)

2. **Replace Icon Files**:
   - Move downloaded PNG files to the `icons/` directory
   - Remove the SVG files
   - Update `manifest.json` to use `.png` extensions instead of `.svg`

3. **Reload Extension**:
   - Go to `chrome://extensions/`
   - Click the refresh icon (🔄) on the extension card

## Usage

### Basic Job Search

1. **Click the Extension Icon**: Look for the blue search icon in your Chrome toolbar
2. **Enter Job Keywords**: Type your desired job title or keywords (e.g., "Software Engineer", "Data Analyst")
3. **Add Location** (Optional): Specify a city, state, or "Remote"
4. **Click "Search Jobs"**: The extension will open LinkedIn and perform the search

### Advanced Filtering

- **Experience Level**: Choose from Internship, Entry level, Associate, Mid-Senior, Director, or Executive
- **Remote Only**: Check the box to filter for remote positions only
- **Auto-Save**: Your search preferences are automatically saved for next time

### Context Menu Search

1. **Select Text**: Highlight any text on any webpage
2. **Right-Click**: Choose "Search [selected text] jobs on LinkedIn"
3. **Automatic Search**: LinkedIn opens with the selected text as keywords

### Search History

The extension automatically maintains a history of your recent searches:
- Last 10 searches are saved locally
- Includes timestamps and search parameters
- Automatically cleaned up after 30 days

## File Structure

```
linkedin-job-search-extension/
├── manifest.json              # Extension configuration
├── popup.html                 # Main UI popup
├── popup.js                   # Popup logic and interactions
├── generate-icons.html        # Icon generation tool
├── create-icons.sh           # Icon creation script
├── scripts/
│   ├── content.js            # LinkedIn page interaction
│   └── background.js         # Background service worker
├── icons/
│   ├── icon16.svg           # Extension icons
│   ├── icon32.svg
│   ├── icon48.svg
│   └── icon128.svg
└── README.md                 # This file
```

## Technical Details

### Permissions

The extension requires these permissions:
- `activeTab`: To interact with the current LinkedIn tab
- `storage`: To save search preferences and history
- `https://www.linkedin.com/*`: To access LinkedIn pages

### Browser Compatibility

- ✅ Chrome (Manifest V3)
- ✅ Edge (Chromium-based)
- ❌ Firefox (requires Manifest V2 conversion)
- ❌ Safari (requires different approach)

### Key Components

1. **Popup Interface** (`popup.html`, `popup.js`):
   - User input form with validation
   - Settings persistence
   - Communication with content scripts

2. **Content Script** (`scripts/content.js`):
   - LinkedIn DOM interaction
   - Form filling and submission
   - Filter application

3. **Background Script** (`scripts/background.js`):
   - Context menu management
   - Search history cleanup
   - Extension lifecycle management

## Development

### Prerequisites
- Google Chrome (latest version)
- Basic knowledge of JavaScript, HTML, CSS
- Familiarity with Chrome Extension APIs

### Local Development

1. **Make Changes**: Edit the source files as needed
2. **Reload Extension**: 
   - Go to `chrome://extensions/`
   - Click refresh icon on the extension card
3. **Test**: Use the extension on LinkedIn to verify changes

### Debugging

- **Popup Issues**: Right-click the extension icon → "Inspect popup"
- **Content Script Issues**: Open DevTools on LinkedIn pages
- **Background Script Issues**: Go to `chrome://extensions/` → "Service Worker" link

## Troubleshooting

### Common Issues

**Extension doesn't appear in toolbar**:
- Check if it's installed in `chrome://extensions/`
- Try pinning it by clicking the puzzle piece icon

**Search doesn't work**:
- Make sure you're on linkedin.com or the extension will open a new tab
- Check that JavaScript is enabled
- Ensure LinkedIn is not blocking the extension

**Filters not applying**:
- LinkedIn's interface changes frequently; some filters may need updates
- Basic search will still work even if advanced filters fail

**Icons not displaying**:
- Generate proper PNG icons using `generate-icons.html`
- Make sure icon files are in the `icons/` directory

### Debug Mode

Enable debug logging:
1. Open DevTools (F12)
2. Go to Console tab
3. Look for messages starting with "LinkedIn Job Search Extension"

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on LinkedIn
5. Submit a pull request

## Privacy

This extension:
- ✅ Only accesses LinkedIn pages
- ✅ Stores data locally in your browser
- ✅ Does not send data to external servers
- ✅ Does not track your browsing activity
- ✅ Open source and transparent

## License

MIT License - see LICENSE file for details

## Changelog

### Version 1.0.0
- Initial release
- Basic job search functionality
- Advanced filtering options
- Search history and persistence
- Context menu integration
- LinkedIn-themed UI

## Support

For issues, suggestions, or contributions:
- Create an issue in the repository
- Check existing issues for solutions
- Review the troubleshooting section

---

**Happy Job Hunting!** 🎯

*Made with ❤️ for job seekers everywhere*