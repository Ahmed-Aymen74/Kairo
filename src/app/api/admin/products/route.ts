import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  adminCreateProduct,
  adminDeleteProduct,
  adminUpdateProduct,
  adminUpdateVariantStock,
  findUserBySessionToken,
  listProducts,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

async function requireStaff() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user || (user.role !== "admin" && user.role !== "staff")) return null;
  return user;
}

async function requireAdminOnly() {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user || user.role !== "admin") return null;
  return user;
}

export async function GET() {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const data = await listProducts({ status: "all" });
  return NextResponse.json(data);
}

const createSchema = z.object({
  nameEn: z.string().min(2),
  nameAr: z.string().min(2),
  categoryId: z.string().min(1),
  descriptionEn: z.string().min(5),
  descriptionAr: z.string().min(2),
  basePrice: z.number().int().positive(),
  imageUrl: z.string().url(),
  sizes: z.array(z.string().min(1)).min(1),
  color: z.string().min(1),
  stock: z.number().int().min(0),
  dropTag: z.string().optional(),
  featured: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data." },
      { status: 400 }
    );
  }
  const product = await adminCreateProduct(user.id, parsed.data);
  return NextResponse.json({ product }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await requireStaff();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();

  if (body.variantId && typeof body.stock === "number") {
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Only administrators can change item stock quantities." },
        { status: 403 }
      );
    }
    if (!Number.isFinite(body.stock) || body.stock < 0) {
      return NextResponse.json(
        { error: "Stock must be zero or greater." },
        { status: 400 }
      );
    }
    const variant = await adminUpdateVariantStock(
      user.id,
      body.variantId,
      Math.floor(body.stock)
    );
    return NextResponse.json({ variant });
  }

  if (body.productId) {
    if (typeof body.basePrice === "number") {
      if (user.role !== "admin") {
        return NextResponse.json(
          { error: "Only administrators can change product prices." },
          { status: 403 }
        );
      }
      if (!Number.isFinite(body.basePrice) || body.basePrice <= 0) {
        return NextResponse.json(
          { error: "Price must be greater than zero." },
          { status: 400 }
        );
      }
    }
    const product = await adminUpdateProduct(user.id, body.productId, {
      status: body.status,
      basePrice:
        typeof body.basePrice === "number"
          ? Math.round(body.basePrice)
          : undefined,
      nameEn: body.nameEn,
      nameAr: body.nameAr,
      featured: body.featured,
    });
    return NextResponse.json({ product });
  }

  return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdminOnly();
  if (!admin) {
    return NextResponse.json(
      { error: "Only administrators can delete products." },
      { status: 403 }
    );
  }
  const productId = req.nextUrl.searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "Missing productId." }, { status: 400 });
  }
  const deleted = await adminDeleteProduct(admin.id, productId);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, productId });
}
