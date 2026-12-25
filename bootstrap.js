// Unpacks the newest app bundle (*.b64), restores the recorded audio from the repo, then starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  const bundles = fs.readdirSync('.').filter((f) => /\.b64$/i.test(f) && !/^backup/i.test(f)).sort();
  const pick = bundles[bundles.length - 1];
  const b64 = fs.readFileSync(pick, 'utf8').replace(/\s+/g, '');
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}
// The recorded word and letter audio is kept in the repo as media-backup*.tar.gz, so the durable
// store can always be rebuilt from the repository even if the database is replaced.
try {
  if (!fs.existsSync('media')) fs.mkdirSync('media');
  const backups = fs.readdirSync('.').filter((f) => /^media-backup.*\.tar\.gz$/i.test(f)).sort();
  for (const b of backups) execSync('tar xzf ' + JSON.stringify(b) + ' -C media', { stdio: 'inherit' });
  const n = fs.readdirSync('media').filter((f) => /\.mp3$/i.test(f)).length;
  console.log('[bootstrap] media restored: ' + n + ' mp3 file(s) from ' + backups.length + ' archive(s)');
} catch (e) {
  console.log('[bootstrap] media restore skipped: ' + e.message);
}
require('./server.js');
