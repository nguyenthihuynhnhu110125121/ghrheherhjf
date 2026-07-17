const fs = require('fs');
const path = require('path');

const dir = 'd:\\\\TraVinh';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && f !== 'toi.html');

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Kiểm tra xem đã có link toi.html chưa
  if (!content.includes('href="toi.html"')) {
    // Thay thế đoạn kết thúc danh sách menu
    content = content.replace(
      /<li class="nav-item"><a class="nav-link( active)?" href="kehoach\.html"( aria-current="page")?>Kế hoạch<\/a><\/li>\s*<\/ul>/,
      (match) => {
        return match.replace('</ul>', '  <li class="nav-item"><a class="nav-link" href="toi.html">Về tôi</a></li>\n      </ul>');
      }
    );
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
}
