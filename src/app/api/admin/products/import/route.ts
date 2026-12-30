import { NextRequest, NextResponse } from "next/server";
import {
  adminCreateProduct,
  findUserBySessionToken,
  listCategories,
} from "@/lib/db/repository";
import { getRawSessionToken } from "@/lib/security/auth";

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

/**
 * Bulk CSV product import for admin/staff.
 * Expected columns:
 * nameEn,nameAr,categorySlug,priceEgp,stock,color,sizes,imageUrl,dropTag
 * Example:
 * "Nile Zip Hoodie","هودي النيل","hoodies",2600,10,"Off-Black","S|M|L|XL","https://...","DROP 04"
 */
export async function POST(req: NextRequest) {
  const user = await findUserBySessionToken(await getRawSessionToken());
  if (!user || (user.role !== "admin" && user.role !== "staff")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { csv } = (await req.json()) as { csv?: string };
    if (!csv || !csv.trim()) {
      return NextResponse.json(
        { error: "Please provide CSV content to import." },
        { status: 400 }
      );
    }

    const categories = await listCategories();
    const lines = csv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return NextResponse.json({ error: "CSV is empty." }, { status: 400 });
    }

    // Skip header row if detected
    const startIdx = lines[0].toLowerCase().includes("nameen") ? 1 : 0;
    const created: string[] = [];
    const errors: string[] = [];

    for (let i = startIdx; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const [
        nameEn,
        nameAr,
        categorySlug,
        priceEgpStr,
        stockStr,
        color,
        sizesStr,
        imageUrl,
        dropTag,
      ] = cols;

      if (!nameEn || !priceEgpStr) {
        errors.push(`Row ${i + 1}: missing nameEn or priceEgp.`);
        continue;
      }

      const cat =
        categories.find(
          (c) =>
            c.slug.toLowerCase() === (categorySlug ?? "").toLowerCase() ||
            c.id === categorySlug
        ) ?? categories[0];

      const basePrice = Math.round(Number(priceEgpStr) * 100);
      if (!Number.isFinite(basePrice) || basePrice <= 0) {
        errors.push(`Row ${i + 1}: invalid price "${priceEgpStr}".`);
        continue;
      }

      const stock = Math.max(0, Number(stockStr ?? 5) || 5);
      const sizes = (sizesStr || "S|M|L|XL")
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);

      const product = await adminCreateProduct(user.id, {
        nameEn,
        nameAr: nameAr || nameEn,
        categoryId: cat.id,
        descriptionEn: `${nameEn} — heavyweight Egyptian streetwear crafted in Cairo.`,
        descriptionAr: `${nameAr || nameEn} — قطعة ستريت وير مصرية مصممة في القاهرة.`,
        basePrice,
        imageUrl:
          imageUrl ||
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
        sizes: sizes.length > 0 ? sizes : ["M", "L"],
        color: color || "Off-Black",
        stock,
        dropTag: dropTag || "DROP 04",
      });

      if (product) created.push(product.nameEn);
    }

    return NextResponse.json({
      imported: created.length,
      created,
      errors,
    });
  } catch (err) {
    console.error("CSV import error:", err);
    return NextResponse.json(
      { error: "Failed to parse CSV import." },
      { status: 500 }
    );
  }
}
