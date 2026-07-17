const fs = require('fs');
const files = ['index.html', 'diadanh.html', 'dacsan.html', 'lehoi.html', 'bando.html', 'camnang.html', 'kehoach.html'];
const target = `<li class="nav-item"><a class="nav-link" href="camnang.html">Cẩm nang</a></li>`;
const replacement = `<li class="nav-item"><a class="nav-link" href="camnang.html">Cẩm nang</a></li>
        <li class="nav-item"><a class="nav-link" href="tour.html">Tour</a></li>`;

files.forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(target, replacement);
  fs.writeFileSync(f, content);
});
console.log('Done');
