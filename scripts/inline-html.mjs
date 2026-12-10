// Gộp toàn bộ JS/CSS của bản build vào 1 file HTML duy nhất (mở được trực tiếp, không cần server).
// Dùng: npm run build:html  (hoặc: node scripts/inline-html.mjs sau khi đã vite build)
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const indexHtml = path.join(dist, 'index.html');
if (!fs.existsSync(indexHtml)) {
  console.error('Chưa có bản build — chạy "vite build" trước.');
  process.exit(1);
}

let html = fs.readFileSync(indexHtml, 'utf8');

// Nhúng CSS
html = html.replace(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/g,
  (_, href) => {
    const css = fs.readFileSync(path.join(dist, href), 'utf8');
    return `<style>\n${css}\n</style>`;
  }
);

// Nhúng JS (module). "</script" trong chuỗi JS phải escape để không đóng thẻ sớm.
html = html.replace(
  /<script type="module"[^>]*src="(\/assets\/[^"]+\.js)"[^>]*><\/script>/g,
  (_, src) => {
    const js = fs
      .readFileSync(path.join(dist, src), 'utf8')
      .replace(/<\/script>/gi, '<\\/script>');
    return `<script type="module">\n${js}\n</script>`;
  }
);

// Cảnh báo nếu vẫn còn tham chiếu asset chưa nhúng
const leftover = html.match(/(src|href)="\/assets\/[^"]+"/g);
if (leftover) {
  console.warn('Còn asset chưa nhúng:', leftover);
}

const out = path.join(dist, 'cqms.html');
fs.writeFileSync(out, html);
console.log(`Đã tạo ${out} (${(fs.statSync(out).size / 1024 / 1024).toFixed(2)} MB)`);
