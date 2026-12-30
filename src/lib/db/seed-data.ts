import type { DatabaseShape, LookbookSlide } from "@/lib/types";

const now = () => new Date().toISOString();
const futureDays = (d: number) =>
  new Date(Date.now() + d * 24 * 60 * 60 * 1000).toISOString();
const pastDays = (d: number) =>
  new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();

// Pre-computed scrypt hash for demo accounts (password hashed at runtime on seed creation too)
export const DEMO_ADMIN_EMAIL = "admin@kairo.eg";
export const DEMO_CUSTOMER_EMAIL = "omar@kairo.eg";

export const LOOKBOOK_SLIDES: LookbookSlide[] = [
  {
    id: "lb-1",
    titleEn: "01 / CONCRETE MONOLITH",
    titleAr: "٠١ / الكتلة الخرسانية",
    subtitleEn: "Heavyweight 480gsm boxy hoodie layered over wide cargo.",
    subtitleAr: "هودي واسع قطن ٤٨٠ جرام مع بنطلون كارجو عريض.",
    imageUrl:
      "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1400&q=85",
    hotspots: [
      {
        x: 48,
        y: 38,
        productSlug: "zamalek-heavy-hoodie",
        labelEn: "Zamalek Heavy Hoodie",
        labelAr: "هودي الزمالك الثقيل",
      },
      {
        x: 52,
        y: 72,
        productSlug: "tahrir-parachute-cargo",
        labelEn: "Tahrir Parachute Cargo",
        labelAr: "بنطلون كارجو التحرير",
      },
    ],
  },
  {
    id: "lb-2",
    titleEn: "02 / MIDNIGHT TRANSIT",
    titleAr: "٠٢ / عبور منتصف الليل",
    subtitleEn: "Technical shell jacket built for wind and late Cairo nights.",
    subtitleAr: "جاكيت تقني مقاوم للرياح لليالي القاهرة المتأخرة.",
    imageUrl:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1400&q=85",
    hotspots: [
      {
        x: 50,
        y: 42,
        productSlug: "corniche-shell-jacket",
        labelEn: "Corniche Shell Jacket",
        labelAr: "جاكيت الكورنيش",
      },
      {
        x: 46,
        y: 22,
        productSlug: "kairo-logo-beanie",
        labelEn: "KAIRO Rib Beanie",
        labelAr: "كاب صوف كايرو",
      },
    ],
  },
  {
    id: "lb-3",
    titleEn: "03 / DESERT IVORY",
    titleAr: "٠٣ / عاج الصحراء",
    subtitleEn: "Washed bone tones cut from combed Egyptian jersey.",
    subtitleAr: "درجات العاج المغسول من القطن المصري الممشط.",
    imageUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=85",
    hotspots: [
      {
        x: 52,
        y: 40,
        productSlug: "siwa-oversized-tee",
        labelEn: "Siwa Boxy Tee",
        labelAr: "تيشيرت سيوة الواسع",
      },
    ],
  },
  {
    id: "lb-4",
    titleEn: "04 / RAW TEXTURE",
    titleAr: "٠٤ / ملمس خام",
    subtitleEn: "Pigment-dyed fleece paired with modular utility bags.",
    subtitleAr: "صوف مصبوغ مع حقيبة كروس عملية.",
    imageUrl:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85",
    hotspots: [
      {
        x: 46,
        y: 46,
        productSlug: "maadi-zip-hoodie",
        labelEn: "Maadi Double-Zip Hoodie",
        labelAr: "هودي المعادي بسوستة مزدوجة",
      },
      {
        x: 58,
        y: 66,
        productSlug: "nile-utility-crossbody",
        labelEn: "Nile Utility Crossbody",
        labelAr: "حقيبة النيل العملية",
      },
    ],
  },
];

export const SOCIAL_GALLERY = [
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1492447166138-50c3889fccb1?auto=format&fit=crop&w=800&q=80",
];

export function buildSeedDatabase(
  adminPasswordHash: string,
  customerPasswordHash: string
): DatabaseShape {
  const ts = now();

  const categories = [
    {
      id: "cat-hoodies",
      nameEn: "Hoodies & Fleece",
      nameAr: "هوديز وصوف",
      slug: "hoodies",
      parentId: null,
      imageUrl:
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "cat-tees",
      nameEn: "Tees & Tops",
      nameAr: "تيشيرتات",
      slug: "tees",
      parentId: null,
      imageUrl:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "cat-bottoms",
      nameEn: "Cargos & Bottoms",
      nameAr: "بناطيل وكارجو",
      slug: "bottoms",
      parentId: null,
      imageUrl:
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "cat-outerwear",
      nameEn: "Outerwear",
      nameAr: "جواكت ومعاطف",
      slug: "outerwear",
      parentId: null,
      imageUrl:
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "cat-accessories",
      nameEn: "Accessories",
      nameAr: "إكسسوارات",
      slug: "accessories",
      parentId: null,
      imageUrl:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const productDefs = [
    {
      id: "prod-1",
      categoryId: "cat-hoodies",
      nameEn: "Zamalek Heavy Hoodie",
      nameAr: "هودي الزمالك الثقيل",
      slug: "zamalek-heavy-hoodie",
      descriptionEn:
        "Cut from 480gsm brushed Egyptian cotton fleece with a cropped boxy silhouette, double-lined structured hood, and drop shoulders. Finished with tonal puff emblem at the chest.",
      descriptionAr:
        "مصنوع من قطن مصري ٤٨٠ جرام ثقيل بقصة عصرية واسعة، غطاء رأس مزدوج وأكتاف منسدلة مع شعار بارز بنفس اللون.",
      fabricEn: "100% Combed Egyptian Cotton · 480 GSM · Machine wash cold inside out.",
      fabricAr: "١٠٠٪ قطن مصري ممشط · ٤٨٠ جرام · يُغسل بارداً بالمقلوب.",
      fitNoteEn: "Boxy oversized fit. Take your true size for the intended drape, or size down for a closer fit.",
      fitNoteAr: "قصة واسعة جداً. اختر مقاسك المعتاد أو مقاساً أصغر لمظهر أكثر تحديداً.",
      basePrice: 285000, // 2,850 EGP
      status: "active" as const,
      featured: true,
      bestseller: true,
      dropTag: "DROP 04",
      colors: [
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Warm Ivory", hex: "#F4F1EA" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [6, 12, 8, 3],
      imgs: [
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-2",
      categoryId: "cat-bottoms",
      nameEn: "Tahrir Parachute Cargo",
      nameAr: "بنطلون كارجو التحرير",
      slug: "tahrir-parachute-cargo",
      descriptionEn:
        "Wide-leg technical cargo constructed from matte water-repellent cotton nylon ripstop. Features articulated knees, six pleated utility pockets, and bungee ankle cinch toggles.",
      descriptionAr:
        "بنطلون كارجو عريض من قطن نايلون مقاوم للماء، مع ركب مفصلية و٦ جيوب عملية وأربطة سفلية قابلة للتعديل.",
      fabricEn: "65% Cotton, 35% Nylon Ripstop · Matte finish · Cold gentle wash.",
      fabricAr: "٦٥٪ قطن، ٣٥٪ نايلون ريب ستوب · لمسة مطفية.",
      fitNoteEn: "Relaxed wide leg with adjustable waist drawcord.",
      fitNoteAr: "قصة واسعة ومريحة مع رباط خصر قابل للتعديل.",
      basePrice: 245000,
      status: "active" as const,
      featured: true,
      bestseller: true,
      dropTag: "DROP 04",
      colors: [
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Stone", hex: "#A8A29A" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [5, 9, 4, 2],
      imgs: [
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-3",
      categoryId: "cat-outerwear",
      nameEn: "Corniche Shell Jacket",
      nameAr: "جاكيت الكورنيش",
      slug: "corniche-shell-jacket",
      descriptionEn:
        "Seam-taped windbreaker shell engineered for unpredictable coastal and Cairo breezes. Concealed matte YKK zip, storm flap, adjustable hood, and orange interior drawcord accents.",
      descriptionAr:
        "جاكيت واقٍ من الرياح بدرزات محكمة وسوستة مخفية، غطاء رأس قابل للتعديل ولمسات برتقالية داخلية.",
      fabricEn: "100% Recycled Technical Nylon · DWR Coating · Wipe clean or cold wash.",
      fabricAr: "١٠٠٪ نايلون تقني معاد تدويره · طبقة طاردة للماء.",
      fitNoteEn: "Structured boxy cut designed to layer cleanly over heavy hoodies.",
      fitNoteAr: "قصة واسعة تسمح بارتدائه فوق الهودي الثقيل بسهولة.",
      basePrice: 360000,
      status: "active" as const,
      featured: true,
      bestseller: true,
      dropTag: "DROP 04",
      colors: [
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Burnt Orange", hex: "#E4571E" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [4, 7, 5, 1],
      imgs: [
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-4",
      categoryId: "cat-tees",
      nameEn: "Siwa Boxy Tee",
      nameAr: "تيشيرت سيوة الواسع",
      slug: "siwa-oversized-tee",
      descriptionEn:
        "Our signature 300gsm heavy jersey tee knit in Mahalla. Features a thick 3cm mock rib collar, dropped shoulder seams, and garment-washed softness.",
      descriptionAr:
        "تيشيرت قطن مصري ٣٠٠ جرام منسوج في المحلة بياقة سميكة وأكتاف منسدلة ومغسول لملمس ناعم.",
      fabricEn: "100% Egyptian Cotton Jersey · 300 GSM · Pre-shrunk.",
      fabricAr: "١٠٠٪ قطن مصري جيرسيه · ٣٠٠ جرام · معالج ضد الانكماش.",
      fitNoteEn: "Boxy relaxed fit. True to size.",
      fitNoteAr: "قصة واسعة مريحة. اختر مقاسك المعتاد.",
      basePrice: 125000,
      status: "active" as const,
      featured: true,
      bestseller: true,
      dropTag: "ESSENTIALS",
      colors: [
        { name: "Warm Ivory", hex: "#F4F1EA" },
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Stone", hex: "#A8A29A" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [14, 20, 15, 10],
      imgs: [
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-5",
      categoryId: "cat-hoodies",
      nameEn: "Maadi Double-Zip Hoodie",
      nameAr: "هودي المعادي بسوستة مزدوجة",
      slug: "maadi-zip-hoodie",
      descriptionEn:
        "Pigment-dyed heavyweight full-zip hoodie with two-way brushed metal zipper, raw-edge kangaroo pocket, and faded stone wash finish.",
      descriptionAr:
        "هودي بسوستة مزدوجة معدنية مصبوغ بلون حجري معتّق مع جيب أمامي وحواف خشنة.",
      fabricEn: "100% Combed Egyptian Cotton · 460 GSM.",
      fabricAr: "١٠٠٪ قطن مصري ممشط · ٤٦٠ جرام.",
      fitNoteEn: "Slightly cropped length with wide sleeves.",
      fitNoteAr: "طول متوسط مع أكمام واسعة.",
      basePrice: 310000,
      status: "active" as const,
      featured: false,
      bestseller: true,
      dropTag: "DROP 04",
      colors: [
        { name: "Stone", hex: "#A8A29A" },
        { name: "Off-Black", hex: "#0E0E0E" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [3, 6, 7, 0],
      imgs: [
        "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-6",
      categoryId: "cat-tees",
      nameEn: "Heliopolis Graphic Tee",
      nameAr: "تيشيرت هليوبوليس الجرافيك",
      slug: "heliopolis-graphic-tee",
      descriptionEn:
        "Editorial back-print tee inspired by Cairo brutalist typography and tramway signage. Heavyweight matte discharge print that softens with every wear.",
      descriptionAr:
        "تيشيرت بطبعة خلفية مستوحاة من الخطوط المعمارية في القاهرة، طباعة مطفية عالية الجودة.",
      fabricEn: "100% Egyptian Cotton · 290 GSM.",
      fabricAr: "١٠٠٪ قطن مصري · ٢٩٠ جرام.",
      fitNoteEn: "Relaxed drop-shoulder silhouette.",
      fitNoteAr: "قصة مريحة بأكتاف منسدلة.",
      basePrice: 140000,
      status: "active" as const,
      featured: false,
      bestseller: false,
      dropTag: "DROP 04",
      colors: [{ name: "Off-Black", hex: "#0E0E0E" }],
      sizes: ["S", "M", "L", "XL"],
      stocks: [8, 10, 6, 4],
      imgs: [
        "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-7",
      categoryId: "cat-bottoms",
      nameEn: "Dokki Sweatpants",
      nameAr: "بنطلون رياضي الدقي",
      slug: "dokki-sweatpants",
      descriptionEn:
        "Open-hem straight-leg sweatpants in matching 480gsm Egyptian fleece. Pintuck front seam for an elevated tailored drape.",
      descriptionAr:
        "بنطلون رياضي مستقيم الساق من قطن ٤٨٠ جرام مع خط أمامي أنيق.",
      fabricEn: "100% Combed Egyptian Cotton · 480 GSM.",
      fabricAr: "١٠٠٪ قطن مصري ممشط · ٤٨٠ جرام.",
      fitNoteEn: "True to size, relaxed straight leg.",
      fitNoteAr: "قصة مستقيمة مريحة. اختر مقاسك المعتاد.",
      basePrice: 215000,
      status: "active" as const,
      featured: false,
      bestseller: false,
      dropTag: "ESSENTIALS",
      colors: [
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Stone", hex: "#A8A29A" },
      ],
      sizes: ["S", "M", "L", "XL"],
      stocks: [7, 11, 9, 5],
      imgs: [
        "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-8",
      categoryId: "cat-outerwear",
      nameEn: "Giza Cropped Bomber",
      nameAr: "بومبر الجيزة القصير",
      slug: "giza-cropped-bomber",
      descriptionEn:
        "Matte satin flight jacket with light quilted insulation, oversized utility sleeve pocket, and clean tonal ribbing.",
      descriptionAr:
        "جاكيت بومبر قصير ببطانة خفيفة وجيب عملي على الكم وتشطيب مطفي فاخر.",
      fabricEn: "100% Heavyweight Matte Twill · Quilted Poly Fill.",
      fabricAr: "١٠٠٪ تويل مطفي ثقيل · بطانة مبطنة.",
      fitNoteEn: "Cropped waist, roomy chest and sleeves.",
      fitNoteAr: "طول قصير عند الخصر مع وسع مريح.",
      basePrice: 395000,
      status: "active" as const,
      featured: true,
      bestseller: false,
      dropTag: "LIMITED",
      colors: [{ name: "Off-Black", hex: "#0E0E0E" }],
      sizes: ["M", "L", "XL"],
      stocks: [2, 3, 1],
      imgs: [
        "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-9",
      categoryId: "cat-accessories",
      nameEn: "Nile Utility Crossbody",
      nameAr: "حقيبة النيل العملية",
      slug: "nile-utility-crossbody",
      descriptionEn:
        "Minimalist structured crossbody bag in coated ballistic canvas with matte magnetic buckle and interior phone sleeve.",
      descriptionAr:
        "حقيبة كروس عملية من كانفاس مقاوم للماء مع إبزيم مغناطيسي مطفي.",
      fabricEn: "Water-resistant Ballistic Canvas · Matte Hardware.",
      fabricAr: "كانفاس مقاوم للماء · إكسسوارات مطفية.",
      fitNoteEn: "One Size — adjustable strap 70–130cm.",
      fitNoteAr: "مقاس واحد — حزام قابل للتعديل.",
      basePrice: 135000,
      status: "active" as const,
      featured: false,
      bestseller: false,
      dropTag: "ESSENTIALS",
      colors: [{ name: "Off-Black", hex: "#0E0E0E" }],
      sizes: ["OS"],
      stocks: [18],
      imgs: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85",
      ],
    },
    {
      id: "prod-10",
      categoryId: "cat-accessories",
      nameEn: "KAIRO Rib Beanie",
      nameAr: "كاب صوف كايرو",
      slug: "kairo-logo-beanie",
      descriptionEn:
        "Fisherman-length ribbed knit beanie with woven burnt-orange archive tag. Soft itch-free yarn blend.",
      descriptionAr:
        "طاقية صوف مضلعة بتصميم قصير مع ليبل برتقالي مميز. خيوط ناعمة ومريحة.",
      fabricEn: "70% Cotton, 30% Recycled Wool.",
      fabricAr: "٧٠٪ قطن، ٣٠٪ صوف معاد تدويره.",
      fitNoteEn: "One Size fits most.",
      fitNoteAr: "مقاس واحد يناسب الجميع.",
      basePrice: 65000,
      status: "active" as const,
      featured: false,
      bestseller: false,
      dropTag: "DROP 04",
      colors: [
        { name: "Off-Black", hex: "#0E0E0E" },
        { name: "Burnt Orange", hex: "#E4571E" },
      ],
      sizes: ["OS"],
      stocks: [0], // intentionally sold out to showcase sold-out & back-in-stock alert!
      imgs: [
        "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=1000&q=85",
      ],
    },
  ];

  const products: DatabaseShape["products"] = [];
  const variants: DatabaseShape["variants"] = [];
  const images: DatabaseShape["images"] = [];

  for (const def of productDefs) {
    products.push({
      id: def.id,
      categoryId: def.categoryId,
      nameEn: def.nameEn,
      nameAr: def.nameAr,
      slug: def.slug,
      descriptionEn: def.descriptionEn,
      descriptionAr: def.descriptionAr,
      fabricEn: def.fabricEn,
      fabricAr: def.fabricAr,
      fitNoteEn: def.fitNoteEn,
      fitNoteAr: def.fitNoteAr,
      basePrice: def.basePrice,
      status: def.status,
      featured: def.featured,
      bestseller: def.bestseller,
      dropTag: def.dropTag,
      createdAt: ts,
      updatedAt: ts,
    });

    def.colors.forEach((col, cIdx) => {
      def.sizes.forEach((size, sIdx) => {
        const skuCode = `${def.slug
          .split("-")
          .map((w) => w.slice(0, 3).toUpperCase())
          .join("")}-${col.name.slice(0, 3).toUpperCase()}-${size}`;
        variants.push({
          id: `var-${def.id}-${cIdx}-${sIdx}`,
          productId: def.id,
          size,
          color: col.name,
          colorHex: col.hex,
          sku: skuCode,
          price: def.basePrice,
          stock: def.stocks[sIdx] ?? 5,
          createdAt: ts,
          updatedAt: ts,
        });
      });
    });

    def.imgs.forEach((url, idx) => {
      images.push({
        id: `img-${def.id}-${idx}`,
        productId: def.id,
        color: def.colors[0]?.name ?? null,
        url,
        altText: `${def.nameEn} - view ${idx + 1}`,
        position: idx,
        createdAt: ts,
        updatedAt: ts,
      });
    });
  }

  const shippingZones: DatabaseShape["shippingZones"] = [
    { id: "sz-cairo", governorate: "Cairo", governorateAr: "القاهرة", fee: 6500, estimatedDays: "1-2 days", createdAt: ts, updatedAt: ts },
    { id: "sz-giza", governorate: "Giza", governorateAr: "الجيزة", fee: 6500, estimatedDays: "1-2 days", createdAt: ts, updatedAt: ts },
    { id: "sz-alex", governorate: "Alexandria", governorateAr: "الإسكندرية", fee: 8000, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-qalyubia", governorate: "Qalyubia", governorateAr: "القليوبية", fee: 7500, estimatedDays: "2 days", createdAt: ts, updatedAt: ts },
    { id: "sz-dakahlia", governorate: "Dakahlia", governorateAr: "الدقهلية", fee: 9000, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-sharqia", governorate: "Sharqia", governorateAr: "الشرقية", fee: 9000, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-gharbia", governorate: "Gharbia", governorateAr: "الغربية", fee: 9000, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-monufia", governorate: "Monufia", governorateAr: "المنوفية", fee: 9000, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-beheira", governorate: "Beheira", governorateAr: "البحيرة", fee: 9500, estimatedDays: "3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-ismailia", governorate: "Ismailia", governorateAr: "الإسماعيلية", fee: 9500, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-suez", governorate: "Suez", governorateAr: "السويس", fee: 9500, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-portsaid", governorate: "Port Said", governorateAr: "بورسعيد", fee: 9500, estimatedDays: "2-3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-damietta", governorate: "Damietta", governorateAr: "دمياط", fee: 9500, estimatedDays: "3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-fayoum", governorate: "Fayoum", governorateAr: "الفيوم", fee: 10000, estimatedDays: "3 days", createdAt: ts, updatedAt: ts },
    { id: "sz-minya", governorate: "Minya", governorateAr: "المنيا", fee: 11000, estimatedDays: "3-4 days", createdAt: ts, updatedAt: ts },
    { id: "sz-asyut", governorate: "Asyut", governorateAr: "أسيوط", fee: 11500, estimatedDays: "3-4 days", createdAt: ts, updatedAt: ts },
    { id: "sz-sohag", governorate: "Sohag", governorateAr: "سوهاج", fee: 11500, estimatedDays: "3-4 days", createdAt: ts, updatedAt: ts },
    { id: "sz-luxor", governorate: "Luxor", governorateAr: "الأقصر", fee: 12000, estimatedDays: "4 days", createdAt: ts, updatedAt: ts },
    { id: "sz-aswan", governorate: "Aswan", governorateAr: "أسوان", fee: 12500, estimatedDays: "4-5 days", createdAt: ts, updatedAt: ts },
    { id: "sz-redsea", governorate: "Red Sea", governorateAr: "البحر الأحمر", fee: 12500, estimatedDays: "4 days", createdAt: ts, updatedAt: ts },
    { id: "sz-southsinai", governorate: "South Sinai", governorateAr: "جنوب سيناء", fee: 13000, estimatedDays: "4-5 days", createdAt: ts, updatedAt: ts },
  ];

  const users: DatabaseShape["users"] = [
    {
      id: "user-admin",
      name: "KAIRO Admin",
      email: DEMO_ADMIN_EMAIL,
      phone: "+201000000001",
      passwordHash: adminPasswordHash,
      role: "admin",
      emailVerified: true,
      twoFactorEnabled: true,
      loyaltyPoints: 0,
      notifyDrops: true,
      notifyOrders: true,
      notifyMarketing: false,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "user-customer",
      name: "Omar Hassan",
      email: DEMO_CUSTOMER_EMAIL,
      phone: "+201000000002",
      passwordHash: customerPasswordHash,
      role: "customer",
      emailVerified: true,
      twoFactorEnabled: false,
      loyaltyPoints: 420,
      notifyDrops: true,
      notifyOrders: true,
      notifyMarketing: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const coupons: DatabaseShape["coupons"] = [
    {
      id: "cpn-1",
      code: "KAIRO10",
      type: "percent",
      value: 10,
      minOrder: 100000,
      usageLimit: 500,
      usedCount: 24,
      startsAt: pastDays(30),
      endsAt: futureDays(365),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "cpn-2",
      code: "DROP04",
      type: "fixed",
      value: 25000, // 250 EGP off
      minOrder: 250000,
      usageLimit: 200,
      usedCount: 12,
      startsAt: pastDays(7),
      endsAt: futureDays(90),
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const orders: DatabaseShape["orders"] = [
    {
      id: "ord-1001",
      orderNumber: "KRO-2026-1001",
      userId: "user-customer",
      email: DEMO_CUSTOMER_EMAIL,
      status: "shipped",
      subtotal: 530000,
      discount: 0,
      shippingFee: 0,
      total: 530000,
      addressSnapshot: {
        fullName: "Omar Hassan",
        phone: "+201000000002",
        governorate: "Cairo",
        city: "Zamalek",
        street: "14 Brazil Street",
        building: "Bldg 8, Apt 4",
      },
      createdAt: pastDays(3),
      updatedAt: pastDays(1),
    },
    {
      id: "ord-1002",
      orderNumber: "KRO-2026-1002",
      userId: null,
      email: "nour@example.com",
      status: "delivered",
      subtotal: 285000,
      discount: 28500,
      shippingFee: 6500,
      total: 263000,
      couponCode: "KAIRO10",
      addressSnapshot: {
        fullName: "Nour El-Din",
        phone: "+201222222222",
        governorate: "Giza",
        city: "Sheikh Zayed",
        street: "Beverly Hills Compound",
        building: "Villa 42",
      },
      createdAt: pastDays(8),
      updatedAt: pastDays(5),
    },
  ];

  const orderItems: DatabaseShape["orderItems"] = [
    {
      id: "oi-1",
      orderId: "ord-1001",
      variantId: "var-prod-1-0-2",
      productId: "prod-1",
      nameSnapshot: "Zamalek Heavy Hoodie",
      skuSnapshot: "ZAMHEAHOO-OFF-L",
      size: "L",
      color: "Off-Black",
      imageUrl: productDefs[0].imgs[0],
      unitPrice: 285000,
      quantity: 1,
      createdAt: pastDays(3),
      updatedAt: pastDays(3),
    },
    {
      id: "oi-2",
      orderId: "ord-1001",
      variantId: "var-prod-2-0-1",
      productId: "prod-2",
      nameSnapshot: "Tahrir Parachute Cargo",
      skuSnapshot: "TAHPARCAR-OFF-M",
      size: "M",
      color: "Off-Black",
      imageUrl: productDefs[1].imgs[0],
      unitPrice: 245000,
      quantity: 1,
      createdAt: pastDays(3),
      updatedAt: pastDays(3),
    },
    {
      id: "oi-3",
      orderId: "ord-1002",
      variantId: "var-prod-1-1-1",
      productId: "prod-1",
      nameSnapshot: "Zamalek Heavy Hoodie",
      skuSnapshot: "ZAMHEAHOO-WAR-M",
      size: "M",
      color: "Warm Ivory",
      imageUrl: productDefs[0].imgs[0],
      unitPrice: 285000,
      quantity: 1,
      createdAt: pastDays(8),
      updatedAt: pastDays(8),
    },
  ];

  const payments: DatabaseShape["payments"] = [
    {
      id: "pay-1",
      orderId: "ord-1001",
      method: "card",
      providerReference: "PMB-904821",
      amount: 530000,
      status: "paid",
      createdAt: pastDays(3),
      updatedAt: pastDays(3),
    },
    {
      id: "pay-2",
      orderId: "ord-1002",
      method: "cod",
      providerReference: null,
      amount: 263000,
      status: "paid",
      createdAt: pastDays(5),
      updatedAt: pastDays(5),
    },
  ];

  const shipments: DatabaseShape["shipments"] = [
    {
      id: "shp-1",
      orderId: "ord-1001",
      courier: "Bosta Express",
      trackingNumber: "BST-8842019",
      status: "in_transit",
      createdAt: pastDays(2),
      updatedAt: pastDays(1),
    },
    {
      id: "shp-2",
      orderId: "ord-1002",
      courier: "Bosta Express",
      trackingNumber: "BST-7710392",
      status: "delivered",
      createdAt: pastDays(7),
      updatedAt: pastDays(5),
    },
  ];

  const reviews: DatabaseShape["reviews"] = [
    {
      id: "rev-1",
      userId: "user-customer",
      userName: "Omar H.",
      productId: "prod-1",
      rating: 5,
      comment:
        "The 480gsm fleece is unreal. Best boxy fit I own from any local brand.",
      approved: true,
      createdAt: pastDays(4),
      updatedAt: pastDays(4),
    },
    {
      id: "rev-2",
      userId: "user-customer",
      userName: "Karim M.",
      productId: "prod-2",
      rating: 5,
      comment:
        "Fabric feels like luxury technical outerwear. Delivery to New Cairo took 24 hours.",
      approved: true,
      createdAt: pastDays(6),
      updatedAt: pastDays(6),
    },
  ];

  const drops: DatabaseShape["drops"] = [
    {
      id: "drop-04",
      titleEn: "DROP 04 — CONCRETE WINTER",
      titleAr: "إصدار ٠٤ — شتاء الخرسانة",
      subtitleEn: "Heavyweight Egyptian fleece, ripstop cargos, and weatherproof shells.",
      subtitleAr: "صوف مصري ثقيل، بناطيل كارجو وجواكت مقاومة للرياح.",
      slug: "drop-04",
      releaseAt: futureDays(9),
      imageUrl:
        "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1600&q=85",
      active: true,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const banners: DatabaseShape["banners"] = [
    {
      id: "ban-1",
      textEn: "FREE SHIPPING ACROSS EGYPT OVER EGP 3,500",
      textAr: "شحن مجاني لجميع محافظات مصر للطلبات فوق ٣٥٠٠ ج.م",
      href: "/shop",
      active: true,
      position: 0,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "ban-2",
      textEn: "DROP 04: CONCRETE WINTER IS NOW LIVE",
      textAr: "الإصدار ٠٤ متوفر الآن بكميات محدودة",
      href: "/shop?drop=DROP+04",
      active: true,
      position: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: "ban-3",
      textEn: "USE CODE KAIRO10 FOR 10% OFF YOUR FIRST ORDER",
      textAr: "استخدم كود KAIRO10 لخصم ١٠٪ على أول طلب",
      href: "/shop",
      active: true,
      position: 2,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  return {
    users,
    sessions: [],
    addresses: [
      {
        id: "addr-1",
        userId: "user-customer",
        label: "Home",
        governorate: "Cairo",
        city: "Zamalek",
        street: "14 Brazil Street",
        building: "Bldg 8, Apt 4",
        phone: "+201000000002",
        isDefault: true,
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    categories,
    products,
    variants,
    images,
    carts: [],
    cartItems: [],
    wishlistItems: [],
    coupons,
    orders,
    orderItems,
    payments,
    shipments,
    returns: [],
    shippingZones,
    reviews,
    newsletterSubscribers: [
      {
        id: "sub-1",
        email: "early@kairo.eg",
        consentAt: pastDays(10),
        createdAt: pastDays(10),
        updatedAt: pastDays(10),
      },
    ],
    stockAlerts: [],
    auditLogs: [
      {
        id: "log-1",
        actorId: "user-admin",
        actorName: "KAIRO Admin",
        action: "SEED_INITIALIZED",
        entity: "system",
        entityId: "kairo-db",
        details: { products: products.length, zones: shippingZones.length },
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    drops,
    banners,
  };
}
