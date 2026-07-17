const fs = require('fs');
const path = require('path');

const dir = 'D:\\TraVinh';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    // Split by lines and remove those containing 'camnang.html'
    content = content.split('\n').filter(line => !line.includes('camnang.html')).join('\n');
    
    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
});
