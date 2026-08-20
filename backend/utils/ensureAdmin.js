/**
 * Auto-bootstrap the Admin account on every server startup.
 *
 * No manual seed step needed — just start the server and log in with:
 *   email:    admin@gmail.com
 *   password: admin@1000
 *
 * (Override via ADMIN_EMAIL / ADMIN_PASSWORD in .env if you want different
 * credentials.) Safe to run on every boot: if the admin already exists it's
 * left untouched, unless the password in .env has changed, in which case
 * it's updated to match so you can always log in with what's in your .env.
 */

const { Admin, User } = require('../models/User');

const DEFAULT_ADMIN_EMAIL = 'admin@gmail.com';
const DEFAULT_ADMIN_PASSWORD = 'admin@1000';

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;

  let admin = await User.findOne({ email }).select('+password');

  if (!admin) {
    admin = await Admin.create({
      fullName: 'Platform Admin',
      email,
      password, // hashed automatically by the pre-save hook on User
      role: 'ADMIN',
      isVerified: true,
      permissionsLevel: 'SUPER',
    });
    console.log(`[ensureAdmin] Admin account created: ${email}`);
    return;
  }

  if (admin.role !== 'ADMIN') {
    console.warn(`[ensureAdmin] A non-admin account already uses ${email}; skipping bootstrap.`);
    return;
}

admin.password = password;
await admin.save();
console.log(`[ensureAdmin] Admin password synced to .env for: ${email}`);

}

module.exports = ensureAdmin;
