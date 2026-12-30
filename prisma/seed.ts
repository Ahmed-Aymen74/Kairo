import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/security/password";
import { buildSeedDatabase } from "../src/lib/db/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding KAIRO PostgreSQL database...");
  const adminHash = await hashPassword(
    process.env.SEED_ADMIN_PASSWORD ?? "Admin@1234"
  );
  const customerHash = await hashPassword(
    process.env.SEED_CUSTOMER_PASSWORD ?? "Customer@1234"
  );
  const seed = buildSeedDatabase(adminHash, customerHash);

  for (const cat of seed.categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        nameEn: cat.nameEn,
        nameAr: cat.nameAr,
        slug: cat.slug,
        imageUrl: cat.imageUrl,
      },
    });
  }

  for (const zone of seed.shippingZones) {
    await prisma.shippingZone.upsert({
      where: { governorate: zone.governorate },
      update: { fee: zone.fee, estimatedDays: zone.estimatedDays },
      create: {
        governorate: zone.governorate,
        governorateAr: zone.governorateAr,
        fee: zone.fee,
        estimatedDays: zone.estimatedDays,
      },
    });
  }

  for (const coupon of seed.coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minOrder: coupon.minOrder,
        usageLimit: coupon.usageLimit,
        startsAt: new Date(coupon.startsAt),
        endsAt: new Date(coupon.endsAt),
        active: coupon.active,
      },
    });
  }

  for (const user of seed.users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        phone: user.phone ?? undefined,
        passwordHash: user.passwordHash,
        role: user.role,
        emailVerified: user.emailVerified,
        twoFactorEnabled: user.twoFactorEnabled,
        loyaltyPoints: user.loyaltyPoints,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
