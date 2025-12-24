const fs = require('fs');
const path = require('path');

// Try to require xlsx, but handle gracefully if not installed
let XLSX;
try {
    XLSX = require('xlsx');
} catch (error) {
    // XLSX will be null if not installed
    XLSX = null;
}

class ImageExtractor {
    constructor() {
        // Common image file extensions
        this.imageExtensions = new Set([
            '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', 
            '.svg', '.ico', '.tiff', '.tif', '.raw', '.heic', 
            '.heif', '.avif', '.jxl'
        ]);
        
        this.results = new Map(); // folder path -> array of image names
    }

    /**
     * Check if a file is an image based on its extension
     * @param {string} fileName - The name of the file
     * @returns {boolean} - True if the file is an image
     */
    isImageFile(fileName) {
        const ext = path.extname(fileName).toLowerCase();
        return this.imageExtensions.has(ext);
    }

    /**
     * Recursively scan a directory for image files
     * @param {string} dirPath - The directory path to scan
     */
    async scanDirectory(dirPath) {
        try {
            const items = await fs.promises.readdir(dirPath, { withFileTypes: true });
            const images = [];

            for (const item of items) {
                const fullPath = path.join(dirPath, item.name);

                if (item.isDirectory()) {
                    // Recursively scan subdirectories
                    await this.scanDirectory(fullPath);
                } else if (item.isFile() && this.isImageFile(item.name)) {
                    // Add image file to current folder's collection
                    images.push(item.name);
                }
            }

            // Only add to results if there are images in this folder
            if (images.length > 0) {
                this.results.set(dirPath, images.sort());
            }

        } catch (error) {
            console.error(`Error scanning directory ${dirPath}:`, error.message);
        }
    }

    /**
     * Get a human-readable folder name from the full path
     * @param {string} folderPath - The full folder path
     * @param {string} basePath - The base path to make relative paths
     * @returns {string} - A readable folder name
     */
    getFolderDisplayName(folderPath, basePath) {
        const relativePath = path.relative(basePath, folderPath);
        return relativePath === '' ? path.basename(basePath) + ' (root)' : relativePath;
    }

    /**
     * Print the results in a formatted way
     * @param {string} basePath - The base path that was scanned
     */
    printResults(basePath) {
        if (this.results.size === 0) {
            console.log('No image files found in the specified directory and its subdirectories.');
            return;
        }

        console.log('\n=== IMAGE EXTRACTION RESULTS ===\n');
        
        let totalImages = 0;
        const sortedFolders = Array.from(this.results.keys()).sort();

        for (const folderPath of sortedFolders) {
            const images = this.results.get(folderPath);
            const displayName = this.getFolderDisplayName(folderPath, basePath);
            
            console.log(`📁 ${displayName} (${images.length} images)`);
            console.log('─'.repeat(50));
            
            images.forEach((image, index) => {
                console.log(`  ${index + 1}. ${image}`);
            });
            
            console.log(''); // Empty line for separation
            totalImages += images.length;
        }

        console.log(`\n📊 Summary: Found ${totalImages} images in ${this.results.size} folders\n`);
    }

    /**
     * Export results to JSON file
     * @param {string} basePath - The base path that was scanned
     * @param {string} outputFile - Optional output file name
     */
    async exportToJSON(basePath, outputFile = 'image-extraction-results.json') {
        try {
            const exportData = {
                scanDate: new Date().toISOString(),
                basePath: basePath,
                totalFolders: this.results.size,
                totalImages: Array.from(this.results.values()).reduce((sum, images) => sum + images.length, 0),
                folders: {}
            };

            // Convert Map to object for JSON serialization
            for (const [folderPath, images] of this.results) {
                const displayName = this.getFolderDisplayName(folderPath, basePath);
                exportData.folders[displayName] = {
                    fullPath: folderPath,
                    imageCount: images.length,
                    images: images
                };
            }

            await fs.promises.writeFile(outputFile, JSON.stringify(exportData, null, 2));
            console.log(`📄 Results exported to: ${outputFile}`);
            
        } catch (error) {
            console.error('Error exporting to JSON:', error.message);
        }
    }

    /**
     * Export results to Excel file
     * @param {string} basePath - The base path that was scanned
     * @param {string} outputFile - Optional output file name
     */
    async exportToExcel(basePath, outputFile = 'image-extraction-results.xlsx') {
        try {
            if (!XLSX) {
                throw new Error('xlsx package is not installed. Run "npm install xlsx" to enable Excel export.');
            }

            // Prepare data for Excel export
            const folders = Array.from(this.results.keys()).sort();
            const folderData = {};
            let maxRows = 0;

            // Process each folder and find the maximum number of images
            for (const folderPath of folders) {
                const images = this.results.get(folderPath);
                const displayName = this.getFolderDisplayName(folderPath, basePath);
                folderData[displayName] = images;
                maxRows = Math.max(maxRows, images.length);
            }

            // Create worksheet data with folder names as columns
            const worksheetData = [];
            
            // Create header row with folder names
            const headerRow = [];
            for (const folderPath of folders) {
                const displayName = this.getFolderDisplayName(folderPath, basePath);
                headerRow.push(displayName);
            }
            worksheetData.push(headerRow);

            // Fill data rows
            for (let i = 0; i < maxRows; i++) {
                const dataRow = [];
                for (const folderPath of folders) {
                    const displayName = this.getFolderDisplayName(folderPath, basePath);
                    const images = folderData[displayName];
                    dataRow.push(images[i] || ''); // Empty cell if no more images in this folder
                }
                worksheetData.push(dataRow);
            }

            // Create workbook and worksheet
            const workbook = XLSX.utils.book_new();
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

            // Set column widths for better readability
            const columnWidths = headerRow.map(() => ({ width: 30 }));
            worksheet['!cols'] = columnWidths;

            // Style the header row (make it bold if supported)
            const headerCellStyle = {
                font: { bold: true },
                fill: { fgColor: { rgb: "CCCCCC" } }
            };

            // Apply styling to header cells
            headerRow.forEach((_, index) => {
                const cellAddress = XLSX.utils.encode_cell({ r: 0, c: index });
                if (!worksheet[cellAddress]) worksheet[cellAddress] = {};
                worksheet[cellAddress].s = headerCellStyle;
            });

            // Add metadata sheet with summary information
            const metadataData = [
                ['Image Extraction Report'],
                ['Scan Date:', new Date().toISOString()],
                ['Base Path:', basePath],
                ['Total Folders:', this.results.size],
                ['Total Images:', Array.from(this.results.values()).reduce((sum, images) => sum + images.length, 0)],
                [''],
                ['Folder Summary:'],
                ['Folder Name', 'Image Count', 'Full Path']
            ];

            // Add folder details to metadata
            for (const folderPath of folders) {
                const images = this.results.get(folderPath);
                const displayName = this.getFolderDisplayName(folderPath, basePath);
                metadataData.push([displayName, images.length, folderPath]);
            }

            const metadataSheet = XLSX.utils.aoa_to_sheet(metadataData);
            metadataSheet['!cols'] = [{ width: 25 }, { width: 15 }, { width: 40 }];

            // Add worksheets to workbook
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Images by Folder');
            XLSX.utils.book_append_sheet(workbook, metadataSheet, 'Summary');

            // Write the file
            XLSX.writeFile(workbook, outputFile);
            console.log(`📊 Results exported to Excel: ${outputFile}`);
            
        } catch (error) {
            console.error('Error exporting to Excel:', error.message);
        }
    }

    /**
     * Main extraction method
     * @param {string} targetPath - The path to scan for images
     * @param {object} exportOptions - Export options {json: boolean, excel: boolean}
     */
    async extractImages(targetPath, exportOptions = { json: false, excel: false }) {
        try {
            // Validate the target path
            const stats = await fs.promises.stat(targetPath);
            if (!stats.isDirectory()) {
                throw new Error('The specified path is not a directory');
            }

            console.log(`🔍 Scanning for images in: ${targetPath}`);
            console.log('📋 Supported formats: JPG, JPEG, PNG, GIF, BMP, WEBP, SVG, ICO, TIFF, RAW, HEIC, HEIF, AVIF, JXL\n');

            // Reset results for new scan
            this.results.clear();

            // Start scanning
            const startTime = Date.now();
            await this.scanDirectory(targetPath);
            const endTime = Date.now();

            // Print results
            this.printResults(targetPath);
            console.log(`⏱️  Scan completed in ${endTime - startTime}ms`);

            // Export to JSON if requested
            if (exportOptions.json) {
                await this.exportToJSON(targetPath);
            }

            // Export to Excel if requested
            if (exportOptions.excel) {
                await this.exportToExcel(targetPath);
            }

        } catch (error) {
            console.error('❌ Error:', error.message);
            process.exit(1);
        }
    }
}

// CLI usage
async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        console.log(`
📸 Image Name Extractor

Usage:
  node imageExtractor.js <folder-path> [options]

Options:
  --json, -j     Export results to JSON file
  --excel, -x    Export results to Excel (XLSX) file
  --both, -b     Export to both JSON and Excel formats
  --help, -h     Show this help message

Examples:
  node imageExtractor.js ./photos
  node imageExtractor.js /Users/username/Pictures --json
  node imageExtractor.js "C:\\Users\\Pictures" --excel
  node imageExtractor.js ./images --both
  node imageExtractor.js ~/Documents/photos -x

Excel Export Format:
  - Each folder becomes a column header
  - Image names are listed in rows under each folder column
  - Includes a summary sheet with metadata and statistics

The script will recursively scan the specified folder and all its subfolders
for image files and group them by their containing folder.
        `);
        return;
    }

    const targetPath = args[0];
    const exportJSON = args.includes('--json') || args.includes('-j');
    const exportExcel = args.includes('--excel') || args.includes('-x');
    const exportBoth = args.includes('--both') || args.includes('-b');

    const exportOptions = {
        json: exportJSON || exportBoth,
        excel: exportExcel || exportBoth
    };

    const extractor = new ImageExtractor();
    await extractor.extractImages(targetPath, exportOptions);
}

// Export the class for potential module usage
module.exports = ImageExtractor;

// Run the CLI if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}