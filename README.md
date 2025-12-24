# Image Name Extractor

A Node.js script that recursively scans a specified folder and its subfolders to extract all image file names, then groups them by their containing folder.

## Features

- 🔍 Recursively scans directories and subdirectories
- 📸 Supports multiple image formats (JPG, JPEG, PNG, GIF, BMP, WEBP, SVG, ICO, TIFF, RAW, HEIC, HEIF, AVIF, JXL)
- 📁 Groups images by folder name
- 📊 Provides summary statistics
- 📄 Optional JSON export functionality
- 🚀 Fast and efficient scanning
- 💻 Cross-platform compatible

## Installation

1. Clone or download this project
2. Navigate to the project directory
3. Install dependencies (optional, uses only Node.js built-in modules):
   ```bash
   npm install
   ```

## Usage

### Basic Usage

```bash
node imageExtractor.js <folder-path>
```

### With JSON Export

```bash
node imageExtractor.js <folder-path> --json
```

### With Excel Export

```bash
node imageExtractor.js <folder-path> --excel
```

### With Both Formats

```bash
node imageExtractor.js <folder-path> --both
```

### Examples

```bash
# Scan the current directory
node imageExtractor.js .

# Scan a specific folder
node imageExtractor.js ./photos

# Scan with absolute path
node imageExtractor.js /Users/username/Pictures

# Scan and export to JSON
node imageExtractor.js ./images --json

# Scan and export to Excel
node imageExtractor.js ./images --excel

# Scan and export to both formats
node imageExtractor.js ./images --both

# Using short flags
node imageExtractor.js ~/Photos -x    # Excel export
node imageExtractor.js ~/Photos -j    # JSON export  
node imageExtractor.js ~/Photos -b    # Both formats

# Show help
node imageExtractor.js --help
```

### Using npm scripts

```bash
# Run with default test folder
npm start

# Run test with sample folder
npm test
```

## Output Format

The script provides a formatted console output showing:

```
=== IMAGE EXTRACTION RESULTS ===

📁 photos (root) (5 images)
──────────────────────────────────────────────────
  1. IMG_001.jpg
  2. IMG_002.png
  3. vacation.jpeg
  4. sunset.webp
  5. portrait.heic

📁 photos/family (3 images)
──────────────────────────────────────────────────
  1. birthday.jpg
  2. christmas.png
  3. reunion.gif

📊 Summary: Found 8 images in 2 folders
```

## Export Formats

### JSON Export

When using the `--json` flag, the script creates a JSON file with detailed results:

```json
{
  "scanDate": "2024-11-04T10:30:00.000Z",
  "basePath": "/path/to/scanned/folder",
  "totalFolders": 2,
  "totalImages": 8,
  "folders": {
    "photos (root)": {
      "fullPath": "/path/to/photos",
      "imageCount": 5,
      "images": ["IMG_001.jpg", "IMG_002.png", "vacation.jpeg", "sunset.webp", "portrait.heic"]
    },
    "photos/family": {
      "fullPath": "/path/to/photos/family",
      "imageCount": 3,
      "images": ["birthday.jpg", "christmas.png", "reunion.gif"]
    }
  }
}
```

### Excel Export

When using the `--excel` flag, the script creates an Excel (.xlsx) file with two worksheets:

**Images by Folder Sheet:**
- Each folder name becomes a column header
- Image file names are listed in rows under their respective folder columns
- Easy to view and analyze image distribution across folders

**Summary Sheet:**
- Scan metadata (date, base path, totals)
- Detailed folder statistics
- Complete folder path information

**Excel Format Benefits:**
- 📊 Visual column-based organization
- 🔍 Easy filtering and sorting
- 📈 Quick analysis of image distribution
- 💼 Professional reporting format
- 🖨️ Print-ready layout

## Supported Image Formats

- **JPEG**: .jpg, .jpeg
- **PNG**: .png
- **GIF**: .gif
- **BMP**: .bmp
- **WebP**: .webp
- **SVG**: .svg
- **ICO**: .ico
- **TIFF**: .tiff, .tif
- **RAW**: .raw
- **HEIC/HEIF**: .heic, .heif
- **AVIF**: .avif
- **JPEG XL**: .jxl

## Module Usage

You can also use this as a module in other Node.js projects:

```javascript
const ImageExtractor = require('./imageExtractor');

async function example() {
    const extractor = new ImageExtractor();
    
    // Export options: { json: boolean, excel: boolean }
    await extractor.extractImages('/path/to/images', { json: true, excel: false });
    await extractor.extractImages('/path/to/images', { json: false, excel: true });
    await extractor.extractImages('/path/to/images', { json: true, excel: true });
}
```

## Requirements

- Node.js (version 12 or higher recommended)
- **xlsx** package for Excel export functionality (install with `npm install xlsx`)
- Core functionality uses only Node.js built-in modules

## Error Handling

The script handles common errors gracefully:
- Invalid directory paths
- Permission issues
- Network drive access problems
- Large directory structures

## Performance

- Optimized for large directory structures
- Minimal memory footprint
- Concurrent file system operations where possible

## License

MIT License - Feel free to use and modify as needed.