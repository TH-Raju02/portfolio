/**
 * Creates the single owner account — or, with --reset, sets a new password for it (break-glass
 * recovery when the email reset is unavailable). Run on the server only:
 *
 *   npm run admin:init                 # email from ADMIN_EMAIL, password from ADMIN_INITIAL_PASSWORD or generated
 *   npm run admin:init -- --reset      # new password for the existing owner, all sessions revoked, lockout cleared
 *
 * A generated password is printed exactly once. Remove ADMIN_INITIAL_PASSWORD from the
 * environment after use. Public sign-up does not exist; this script is the only way to create the account.
 */
import { randomBytes } from 'node:crypto';
import { hashPassword } from '@/lib/auth/password';
import { connectDB, disconnectDB } from '@/lib/database/connection';
import { AdminModel, SessionModel } from '@/modules/auth/auth.model';
import { passwordPolicy } from '@/modules/auth/auth.schema';
import { recordActivity } from '@/modules/activity/activity.service';

function generatePassword(): string {
  // 24 chars from a 64-symbol alphabet (~144 bits) plus guaranteed classes for the policy.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_=+';
  const bytes = randomBytes(24);
  const body = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
  return `${body}Aa7!`;
}

async function main() {
  const reset = process.argv.includes('--reset');
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Set ADMIN_EMAIL in .env.local first.');

  const provided = process.env.ADMIN_INITIAL_PASSWORD;
  const password = provided || generatePassword();
  const policy = passwordPolicy.safeParse(password);
  if (!policy.success) throw new Error(`ADMIN_INITIAL_PASSWORD does not meet the policy: ${policy.error.issues.map((i) => i.message).join('; ')}`);

  await connectDB();
  const existing = await AdminModel.findOne({});

  if (!reset) {
    if (existing) {
      console.error('An owner account already exists. Use `npm run admin:init -- --reset` to set a new password.');
      process.exitCode = 1;
      return;
    }
    await AdminModel.create({ email, passwordHash: await hashPassword(password), passwordChangedAt: new Date() });
    await recordActivity({ kind: 'system', action: 'admin.created', summary: 'admin:init' });
    console.log(`Owner account created for ${email}.`);
  } else {
    if (!existing) throw new Error('No owner account exists yet — run without --reset.');
    const now = new Date();
    await AdminModel.updateOne(
      { _id: existing._id },
      { $set: { email, passwordHash: await hashPassword(password), passwordChangedAt: now, failedLoginCount: 0, lockedUntil: null } },
    );
    const revoked = await SessionModel.updateMany({ adminId: existing._id, revokedAt: null }, { $set: { revokedAt: now } });
    await recordActivity({ kind: 'security', action: 'password.reset_cli', summary: `${revoked.modifiedCount} sessions revoked` });
    console.log(`Password reset for ${email}. ${revoked.modifiedCount} session(s) signed out.`);
  }

  if (provided) console.log('Password taken from ADMIN_INITIAL_PASSWORD — remove it from your environment now.');
  else console.log(`\nGenerated password (shown once — store it in a password manager):\n\n  ${password}\n`);
  console.log('Sign in at /admin/login.');
}

main()
  .catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
