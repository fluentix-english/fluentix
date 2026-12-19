// Unpacks the app bundle (app.b64, app2.b64, app3.b64 ... joined in order) and starts FLUENTIX.
const { execSync } = require('child_process');
const fs = require('fs');
if (!fs.existsSync('server.js')) {
  const files = fs.readdirSync('.')
    .filter((f) => /^app\d*\.b64$/.test(f))
    .sort((a, b) => (parseInt(a.replace(/\D/g, '') || '1', 10) - parseInt(b.replace(/\D/g, '') || '1', 10)));
  let b64 = '';
  for (const f of files) b64 += fs.readFileSync(f, 'utf8').trim();
  fs.writeFileSync('app.tgz', Buffer.from(b64, 'base64'));
  execSync('tar xzf app.tgz', { stdio: 'inherit' });
}

// Temporary, idempotent migration for the existing FLUENTIX teacher login.
// Uses the same vault-supplied environment value and password hashing as the account seed.
const persistence = require('./src/persist');
const originalStart = persistence.start;
persistence.start = function startWithTeacherRotation(db) {
  let rotatedHash;
  try {
    const target = process.env.FX_TEACHER_PASSWORD;
    if (target && fs.readFileSync('data/.restore_status', 'utf8').trim() === 'ok') {
      const { hashPassword, verifyPassword } = require('./src/util');
      const teachers = db.prepare('SELECT password_hash FROM teachers WHERE username = ? LIMIT 2').all('teacher');
      if (teachers.length === 1 && !verifyPassword(target, teachers[0].password_hash)) {
        const replacement = hashPassword(target);
        const change = db.prepare('UPDATE teachers SET password_hash = ? WHERE username = ? AND password_hash = ?')
          .run(replacement, 'teacher', teachers[0].password_hash);
        if (Number(change.changes) === 1) {
          rotatedHash = replacement;
          console.log('[teacher-rotation] updated existing account');
        }
      }
    }
  } catch {
    console.error('[teacher-rotation] no confirmed change');
  }
  const result = originalStart.call(this, db);
  if (rotatedHash) {
    // Give the normal snapshot loop another pass after any prior instance has shut down.
    setTimeout(() => {
      try {
        db.prepare('UPDATE teachers SET password_hash = password_hash WHERE username = ? AND password_hash = ?')
          .run('teacher', rotatedHash);
      } catch {
        console.error('[teacher-rotation] could not request a second snapshot');
      }
    }, 35000).unref();
  }
  return result;
};
require('./server.js');
