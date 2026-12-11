import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { slugify, gramsToTola, parseSizeTokens } from "@/lib/utils";
import { recordAuditLog } from "@/lib/logger";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export async function GET() {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      sizes: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "sku",
    "name",
    "categorySlug",
    "price",
    "salePrice",
    "weightGrams",
    "purity",
    "stockQuantity",
    "isAvailable",
    "isNewArrival",
    "isBestSeller",
    "isFeatured",
    "sizes",
    "tags",
    "imageUrls",
    "description",
  ];

  const rows = products.map((p) =>
    [
      p.sku,
      p.name,
      p.category.slug,
      p.price,
      p.salePrice ?? "",
      p.weightGrams ?? "",
      p.purity ?? "",
      p.stockQuantity,
      p.isAvailable,
      p.isNewArrival,
      p.isBestSeller,
      p.isFeatured,
      p.sizes.map((s) => s.sizeValue).join("|"),
      p.tags.join("|"),
      p.images.map((i) => i.url).join("|"),
      p.description,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="al-aisha-products-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const csvText = typeof body?.csv === "string" ? body.csv : "";
  if (!csvText.trim()) {
    return NextResponse.json({ error: "CSV content is empty" }, { status: 400 });
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((l: string) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return NextResponse.json(
      { error: "CSV must include a header row and at least one product row" },
      { status: 400 }
    );
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const categories = await prisma.category.findMany();
  const categoryBySlug = new Map(categories.map((c) => [c.slug.toLowerCase(), c]));

  let imported = 0;
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const row = parseCsvLine(lines[i]);
    const get = (col: string) => {
      const idx = headers.indexOf(col.toLowerCase());
      return idx >= 0 ? row[idx] || "" : "";
    };

    const sku = get("sku").toUpperCase();
    const name = get("name");
    const categorySlug = get("categoryslug").toLowerCase();
    const price = Number(get("price"));

    if (!sku || !name || !categorySlug || !Number.isFinite(price) || price <= 0) {
      errors.push(`Row ${i + 1}: Missing valid sku, name, categorySlug, or price.`);
      continue;
    }

    const category = categoryBySlug.get(categorySlug);
    if (!category) {
      errors.push(`Row ${i + 1}: Unknown categorySlug "${categorySlug}".`);
      continue;
    }

    const salePriceRaw = Number(get("saleprice"));
    const weightGramsRaw = Number(get("weightgrams"));
    const stockRaw = Number(get("stockquantity") || "0");
    const sizesRaw = parseSizeTokens(get("sizes").replace(/\|/g, ","));
    const tagsRaw = get("tags")
      .split("|")
      .map((t) => t.trim())
      .filter(Boolean);
    const imagesRaw = get("imageurls")
      .split("|")
      .map((u) => u.trim())
      .filter(Boolean);

    const slug = slugify(name);
    const weightGrams = Number.isFinite(weightGramsRaw) && weightGramsRaw > 0 ? weightGramsRaw : null;

    await prisma.product.upsert({
      where: { sku },
      update: {
        name,
        price: Math.round(price),
        salePrice: Number.isFinite(salePriceRaw) && salePriceRaw > 0 ? Math.round(salePriceRaw) : null,
        weightGrams,
        weightTola: weightGrams ? gramsToTola(weightGrams) : null,
        purity: get("purity") || null,
        stockQuantity: Math.max(0, Math.round(stockRaw)),
        isAvailable: get("isavailable").toLowerCase() !== "false",
        isNewArrival: get("isnewarrival").toLowerCase() === "true",
        isBestSeller: get("isbestseller").toLowerCase() === "true",
        isFeatured: get("isfeatured").toLowerCase() === "true",
        description: get("description") || `${name} crafted by Al Aisha Jewellers.`,
      },
      create: {
        sku,
        name,
        slug: `${slug}-${sku.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
        categoryId: category.id,
        price: Math.round(price),
        salePrice: Number.isFinite(salePriceRaw) && salePriceRaw > 0 ? Math.round(salePriceRaw) : null,
        weightGrams,
        weightTola: weightGrams ? gramsToTola(weightGrams) : null,
        purity: get("purity") || null,
        stockQuantity: Math.max(0, Math.round(stockRaw)),
        isAvailable: get("isavailable").toLowerCase() !== "false",
        isNewArrival: get("isnewarrival").toLowerCase() === "true",
        isBestSeller: get("isbestseller").toLowerCase() === "true",
        isFeatured: get("isfeatured").toLowerCase() === "true",
        tags: tagsRaw,
        description: get("description") || `${name} crafted by Al Aisha Jewellers.`,
        images: {
          create: imagesRaw.map((url, idx) => ({
            url,
            altText: name,
            sortOrder: idx,
          })),
        },
        sizes: {
          create: category.requiresSizes
            ? sizesRaw.map((s, idx) => ({
                sizeValue: s,
                sortOrder: idx,
              }))
            : [],
        },
      },
    });
    imported++;
  }

  await recordAuditLog({
    userId: session.user.id,
    actorEmail: session.user.email,
    action: "PRODUCT_CSV_IMPORT",
    entityType: "Product",
    details: { imported, errorCount: errors.length },
  });

  return NextResponse.json({ imported, errors });
}
