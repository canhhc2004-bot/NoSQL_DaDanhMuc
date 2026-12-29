import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.resolve(__dirname, '..');
const apiRouteDir = path.join(webDir, 'src', 'app', 'api');
const apiRouteFile = path.join(apiRouteDir, '[[...route]]', 'route.ts');
const tempApiDir = path.join(webDir, '_api_dev_backup');
const tempApiFile = path.join(webDir, '_api_dev_route.ts.bak');

// Khôi phục lại nếu lần build trước bị ngắt giữa chừng
if (fs.existsSync(tempApiDir) && !fs.existsSync(apiRouteDir)) {
  fs.renameSync(tempApiDir, apiRouteDir);
}
if (fs.existsSync(tempApiFile) && !fs.existsSync(apiRouteFile)) {
  fs.mkdirSync(path.dirname(apiRouteFile), { recursive: true });
  fs.writeFileSync(apiRouteFile, fs.readFileSync(tempApiFile));
  fs.unlinkSync(tempApiFile);
}

let movedMode = null; // 'dir' | 'file'
try {
  if (fs.existsSync(apiRouteDir)) {
    try {
      fs.renameSync(apiRouteDir, tempApiDir);
      movedMode = 'dir';
    } catch {
      // Trên Windows khi có tiến trình dev/IDE đang giữ khóa thư mục, chỉ cần tạm gỡ file route.ts
      if (fs.existsSync(apiRouteFile)) {
        fs.writeFileSync(tempApiFile, fs.readFileSync(apiRouteFile));
        fs.unlinkSync(apiRouteFile);
        movedMode = 'file';
      }
    }
  }

  console.log('>>> Đang đóng gói giao diện tĩnh Next.js cho Cloudflare Pages...');
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      execSync('npx next build', {
        cwd: webDir,
        stdio: 'inherit',
        env: {
          ...process.env,
          CF_STATIC_EXPORT: '1',
        },
      });
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) {
        console.log(`>>> Thử lại lần ${attempt + 1}/3...`);
      }
    }
  }
  if (lastErr) throw lastErr;
  console.log('>>> Đã tạo thành công thư mục tĩnh apps/web/out sẵn sàng đẩy lên Cloudflare!');
} finally {
  if (movedMode === 'dir' && fs.existsSync(tempApiDir)) {
    fs.renameSync(tempApiDir, apiRouteDir);
  } else if (movedMode === 'file' && fs.existsSync(tempApiFile)) {
    fs.mkdirSync(path.dirname(apiRouteFile), { recursive: true });
    fs.writeFileSync(apiRouteFile, fs.readFileSync(tempApiFile));
    fs.unlinkSync(tempApiFile);
  }
}
