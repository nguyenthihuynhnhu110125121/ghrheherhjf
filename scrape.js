const https = require('https');
const fs = require('fs');

const apiKey = '479d724c77450b0ec97fb259a68d135db6ff4f18';
const queries = ['Trà Vinh Lodge resort', 'Bánh tét Trà Cuôn Trà Vinh'];
const filenames = ['scraped_lodge.jpg', 'scraped_banhtet.jpg'];

async function searchAndDownload(query, filename) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ q: query, type: 'images' });
    const options = {
      hostname: 'google.serper.dev',
      path: '/images',
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          if (json.images && json.images.length > 0) {
            const imageUrl = json.images[0].imageUrl;
            console.log(`Found image for ${query}: ${imageUrl}`);
            
            // Download image
            https.get(imageUrl, (imgRes) => {
              if (imgRes.statusCode === 200 || imgRes.statusCode === 301 || imgRes.statusCode === 302) {
                let actualUrl = imageUrl;
                if (imgRes.headers.location) actualUrl = imgRes.headers.location;
                
                const protocol = actualUrl.startsWith('https') ? require('https') : require('http');
                protocol.get(actualUrl, (finalRes) => {
                  const fileStream = fs.createWriteStream(`assets/images/${filename}`);
                  finalRes.pipe(fileStream);
                  fileStream.on('finish', () => {
                    console.log(`Saved ${filename}`);
                    resolve();
                  });
                }).on('error', reject);
              }
            }).on('error', reject);
          } else {
            console.log(`No images found for ${query}`);
            resolve();
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function run() {
  try {
    await searchAndDownload(queries[0], filenames[0]);
    await searchAndDownload(queries[1], filenames[1]);
    console.log('Scraping complete!');
  } catch (err) {
    console.error(err);
  }
}

run();
