const fs = require('fs');
const path = require('path');
const { minify } = require('terser');

/**
 * Recursively find all .js files in a directory
 */
function findJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findJsFiles(filePath, fileList);
    } else if (file.endsWith('.js')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

/**
 * Minify JS files while preserving JSDoc comments
 */
async function minifyWithJSDoc() {
  const distDir = path.join(process.cwd(), 'dist');
  
  if (!fs.existsSync(distDir)) {
    console.log('❌ dist directory not found. Run tsc first.');
    process.exit(1);
  }
  
  console.log('🔍 Finding JavaScript files...');
  const jsFiles = findJsFiles(distDir);
  console.log(`📦 Found ${jsFiles.length} JavaScript files`);
  
  let processedCount = 0;
  let errorCount = 0;
  
  for (const filePath of jsFiles) {
    try {
      const code = fs.readFileSync(filePath, 'utf8');
      
      // Minify with options to preserve only JSDoc comments
      const result = await minify(code, {
        compress: false, // Don't compress to keep code readable
        mangle: false,   // Don't mangle variable names
        format: {
          comments: function(node, comment) {
            // Keep only JSDoc comments (/** ... */) that contain Swagger annotations
            if (comment.type === 'comment2') { // Block comments
              const text = comment.value;
              // Keep JSDoc comments that start with * (JSDoc format)
              // or explicitly contain Swagger/OpenAPI annotations
              return (text.startsWith('*') && text.trim().startsWith('*')) || 
                     text.includes('@swagger') || 
                     text.includes('@openapi');
            }
            return false; // Remove all line comments and regular block comments
          },
          beautify: true, // Keep code formatted
          indent_level: 2,
          preserve_annotations: true
        }
      });
      
      if (result.code) {
        fs.writeFileSync(filePath, result.code, 'utf8');
        processedCount++;
      }
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error.message);
      errorCount++;
    }
  }
  
  console.log(`✅ Processed ${processedCount} files successfully`);
  if (errorCount > 0) {
    console.log(`⚠️  ${errorCount} files had errors`);
  }
  console.log('🎉 Minification complete! JSDoc comments preserved.');
}

// Run the minification
minifyWithJSDoc().catch(error => {
  console.error('❌ Minification failed:', error);
  process.exit(1);
});
