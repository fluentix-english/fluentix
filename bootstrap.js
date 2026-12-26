// Unpacks the newest app bundle (*.b64), restores the recorded audio from the repo, then starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');

// Bundle names end in a number (fx-bundle-i2, fx-bundle-i10). A plain sort reads those digits as
// text, so "i10" sorts before "i9" and the newest bundle would be skipped. Compare digit runs as
// numbers so the newest bundle is always the one unpacked.
function naturalCompare(a, b) {
  const parts = (s) => String(s).match(/\d+|\D+/g) || [];
  const ax = parts(a);
  const bx = parts(b);
  const n = Math.max(ax.length, bx.length);
  for (let i = 0; i < n; i++) {
    const x = ax[i];
    const y = bx[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xNum = /^\d+$/.test(x);
    const yNum = /^\d+$/.test(y);
    if (xNum && yNum) {
      const d = Number(x) - Number(y);
      if (d !== 0) return d;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return 0;
}

if (!fs.existsSync('server.js')) {
  const bundles = fs.readdirSync('.').filter((f) => /\.b64$/i.test(f) && !/^backup/i.test(f)).sort(naturalCompare);
  const pick = bundles[bundles.length - 1];
  console.log('[bootstrap] using bundle ' + pick + ' (newest of ' + bundles.length + ')');
  const b64 = fs.readFileSync(pick, 'utf8').replace(/\s+/g, '');
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
  // Leave a note of which bundle is live so /__version can say it without guessing.
  fs.writeFileSync('BUNDLE.txt', pick + '\n');
}
// The recorded word and letter audio is kept in the repo as media-backup*.tar.gz, so the durable
// store can always be rebuilt from the repository even if the database is replaced.
try {
  if (!fs.existsSync('media')) fs.mkdirSync('media');
  const backups = fs.readdirSync('.').filter((f) => /^media-backup.*\.tar\.gz$/i.test(f)).sort(naturalCompare);
  for (const b of backups) execSync('tar xzf ' + JSON.stringify(b) + ' -C media', { stdio: 'inherit' });
  const n = fs.readdirSync('media').filter((f) => /\.mp3$/i.test(f)).length;
  console.log('[bootstrap] media restored: ' + n + ' mp3 file(s) from ' + backups.length + ' archive(s)');
} catch (e) {
  console.log('[bootstrap] media restore skipped: ' + e.message);
}
require('./server.js');
