const fs = require('fs');
const files = ['index.html', 'diadanh.html', 'dacsan.html', 'lehoi.html', 'bando.html', 'camnang.html', 'kehoach.html', 'tour.html'];
files.forEach(f => {
  let c = fs.readFileSync(f, 'utf8');
  c = c.replace(/<div class="naga-left"><\/div>\r?\n?/g, '');
  c = c.replace(/<div class="naga-right"><\/div>\r?\n?/g, '');
  fs.writeFileSync(f, c);
});
console.log('Removed naga divs from HTML files');
