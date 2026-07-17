const https = require('https');
const fs = require('fs');
const path = require('path');

const API_KEYS = [
  '479d724c77450b0ec97fb259a68d135db6ff4f18',
  '2148af3682cac1e1c354d9a0db757fb3e0486acd'
];
let currentKeyIndex = 0;

const DEST_DIR = path.join(__dirname, '..', 'assets', 'images', 'tours');
const DATA_FILE = path.join(__dirname, '..', 'assets', 'js', 'tour_data.js');

if (!fs.existsSync(DEST_DIR)) {
  fs.mkdirSync(DEST_DIR, { recursive: true });
}

function getNextKey() {
  const key = API_KEYS[currentKeyIndex];
  currentKeyIndex = (currentKeyIndex + 1) % API_KEYS.length;
  return key;
}

function fetchSerper(endpoint, query) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ q: query, gl: "vn", hl: "vi" });
    const options = {
      hostname: 'google.serper.dev',
      path: `/${endpoint}`,
      method: 'POST',
      headers: {
        'X-API-KEY': getNextKey(),
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };

    const req = https.request(options, (res) => {
      let chunks = [];
      res.on('data', (d) => chunks.push(d));
      res.on('end', () => {
        try {
          const raw = Buffer.concat(chunks).toString();
          const result = JSON.parse(raw);
          resolve(result);
        } catch (e) {
          console.error("Failed to parse JSON. Raw response:");
          console.error(Buffer.concat(chunks).toString().substring(0, 500));
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, (res) => {
      if (res.statusCode !== 200) {
        if (res.statusCode === 301 || res.statusCode === 302) {
          // Handle redirect
          downloadImage(res.headers.location, filename).then(resolve).catch(reject);
          return;
        }
        reject(new Error(`Failed to get '${url}' (${res.statusCode})`));
        return;
      }
      const filePath = path.join(DEST_DIR, filename);
      const file = fs.createWriteStream(filePath);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(`assets/images/tours/${filename}`);
      });
    });
    req.on('error', reject);
    // Timeout
    req.setTimeout(5000, () => {
      req.abort();
      reject(new Error('Timeout'));
    });
  });
}

async function scrapeTours() {
  console.log("Starting to scrape tour data and images...");
  
  const tourQueries = [
    { id: 'tour1', title: "Tour Sinh Thái Cồn Chim Trà Vinh", search: "Cồn Chim Trà Vinh du lịch", q_image: "du lịch sinh thái Cồn Chim Trà Vinh" },
    { id: 'tour2', title: "Tour Khám Phá Văn Hóa Khmer", search: "Chùa Âng Ao Bà Om Trà Vinh", q_image: "Chùa Âng Ao Bà Om Trà Vinh" },
    { id: 'tour3', title: "Tour Biển Ba Động - Thiền Viện Trúc Lâm", search: "Biển Ba Động Thiền Viện Trúc Lâm Trà Vinh", q_image: "Biển Ba Động Trà Vinh" },
    { id: 'tour4', title: "Tour Cù Lao Tân Quy 1 Ngày", search: "Cù lao Tân Quy Trà Vinh", q_image: "Cù lao Tân Quy Trà Vinh" }
  ];

  let scrapedTours = [];

  for (const tq of tourQueries) {
    console.log(`\nScraping content for: ${tq.title}`);
    let snippet = "Khám phá vẻ đẹp Trà Vinh...";
    let imgPath = "assets/images/header-bg.jpg"; // fallback

    try {
      // 1. Scrape text content
      const searchRes = await fetchSerper('search', tq.search);
      if (searchRes.organic && searchRes.organic.length > 0) {
        snippet = searchRes.organic[0].snippet;
        console.log(`- Found content: ${snippet}`);
      }

      // 2. Scrape images
      const imgRes = await fetchSerper('images', tq.q_image);
      let downloaded = false;
      if (imgRes.images && imgRes.images.length > 0) {
        for (let i = 0; i < Math.min(3, imgRes.images.length); i++) {
          const imgUrl = imgRes.images[i].imageUrl;
          if (!imgUrl.startsWith('https://')) continue;
          
          try {
            console.log(`- Downloading image from ${imgUrl}`);
            // Ext filename
            let ext = '.jpg';
            if (imgUrl.includes('.png')) ext = '.png';
            else if (imgUrl.includes('.webp')) ext = '.webp';
            
            const filename = `${tq.id}_${i}${ext}`;
            const localPath = await downloadImage(imgUrl, filename);
            imgPath = localPath;
            console.log(`  -> Saved to ${localPath}`);
            downloaded = true;
            break; // Stop after first successful download
          } catch (e) {
            console.log(`  -> Failed to download: ${e.message}`);
          }
        }
      }
      
      if (!downloaded) {
        console.log("- Could not download any images, using fallback.");
      }

    } catch (e) {
      console.error(`Error processing ${tq.title}:`, e);
    }

    scrapedTours.push({
      id: tq.id,
      title: tq.title,
      description: snippet,
      image: imgPath,
      price: Math.floor(Math.random() * 10 + 5) * 100000 + " VNĐ" // Random price 500k-1500k
    });
  }

  // Generate the JS file content
  const jsContent = `// Tự động tạo bởi script scrape_tours.js
window.TOUR_DATA = ${JSON.stringify(scrapedTours, null, 2)};
`;

  fs.writeFileSync(DATA_FILE, jsContent);
  console.log(`\nSuccessfully saved data to ${DATA_FILE}`);
}

scrapeTours().catch(console.error);
