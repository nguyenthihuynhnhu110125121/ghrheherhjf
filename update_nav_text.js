const fs = require('fs');
const path = require('path');

const dir = 'd:\\\\TraVinh';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (content.includes('>Về tôi<')) {
    content = content.replace(/>Về tôi</g, '>Tài khoản<');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
}
