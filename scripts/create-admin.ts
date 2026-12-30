import { createUser, findUserByEmail } from "../src/lib/db/repository";
import { hashPassword } from "../src/lib/security/password";

/**
 * Usage:
 *   npx tsx scripts/create-admin.ts "Full Name" "email@domain.com" "StrongPassword123!"
 *
 * For PostgreSQL production mode (when USE_POSTGRES=true & DATABASE_URL are set):
 *   Use --postgres flag:
 *   npx tsx scripts/create-admin.ts "Full Name" "email@domain.com" "StrongPassword123!" --postgres
 */
async function main() {
  const args = process.argv.slice(2);
  const usePostgres = args.includes("--postgres");
  const positional = args.filter((a) => a !== "--postgres");
  const [name, email, password] = positional;

  if (!name || !email || !password || password.length < 8) {
    console.error(
      'Usage: npx tsx scripts/create-admin.ts "Full Name" "email@domain.com" "Password8Chars+" [--postgres]'
    );
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);

  if (usePostgres) {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    try {
      const user = await prisma.user.upsert({
        where: { email: email.toLowerCase().trim() },
        update: {
          name: name.trim(),
          passwordHash,
          role: "admin",
          emailVerified: true,
          twoFactorEnabled: true,
        },
        create: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          passwordHash,
          role: "admin",
          emailVerified: true,
          twoFactorEnabled: true,
        },
      });
      console.log(`PostgreSQL admin ready: ${user.email} (id=${user.id})`);
    } finally {
      await prisma.$disconnect();
    }
    return;
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    console.error(
      `User ${email} already exists in .data/kairo-db.json (role=${existing.role}). Edit its role to "admin" or use a new email.`
    );
    process.exit(1);
  }

  const user = await createUser({
    name,
    email,
    passwordHash,
    role: "admin",
  });
  console.log(`Local admin created: ${user.email} (role=${user.role})`);
}

main().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
