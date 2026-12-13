import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const categories = [
  ["novels", "Novels", "روايات"],
  ["arabic-literature", "Arabic Literature", "الأدب العربي"],
  ["poetry", "Poetry", "شعر"],
  ["self-development", "Self Development", "تطوير الذات"],
  ["history", "History", "تاريخ"],
  ["philosophy", "Philosophy", "فلسفة"],
  ["children", "Children", "كتب الأطفال"],
  ["religion", "Religion & Spirituality", "دين وروحانيات"],
  ["science", "Science", "علوم"],
  ["classics", "World Classics", "كلاسيكيات عالمية"],
] as const;

const authors = [
  ["naguib-mahfouz", "Naguib Mahfouz", "نجيب محفوظ", "Nobel laureate and the giant of the Arabic novel.", "حائز على جائزة نوبل وعملاق الرواية العربية.", true],
  ["gibran-khalil-gibran", "Gibran Khalil Gibran", "جبران خليل جبران", "Lebanese poet, writer and artist, author of The Prophet.", "شاعر وكاتب وفنان لبناني، مؤلف كتاب النبي.", true],
  ["mahmoud-darwish", "Mahmoud Darwish", "محمود درويش", "Palestinian poet whose verses became the voice of a people.", "شاعر فلسطيني أصبحت قصائده صوت شعب.", true],
  ["nizar-qabbani", "Nizar Qabbani", "نزار قباني", "Syrian poet celebrated as the poet of love.", "شاعر سوري لُقّب بشاعر الحب والمرأة.", true],
  ["ahlam-mosteghanemi", "Ahlam Mosteghanemi", "أحلام مستغانمي", "Algerian novelist and one of the best-selling Arab authors.", "روائية جزائرية ومن أكثر الكتّاب العرب مبيعاً.", true],
  ["amin-maalouf", "Amin Maalouf", "أمين معلوف", "Lebanese-French author of historical novels and essays.", "كاتب لبناني فرنسي اشتهر بالروايات التاريخية.", true],
  ["tayeb-salih", "Tayeb Salih", "الطيب صالح", "Sudanese novelist, author of Season of Migration to the North.", "روائي سوداني، مؤلف موسم الهجرة إلى الشمال.", false],
  ["paulo-coelho", "Paulo Coelho", "باولو كويلو", "Brazilian novelist, author of The Alchemist.", "روائي برازيلي، مؤلف رواية الخيميائي.", true],
  ["george-orwell", "George Orwell", "جورج أورويل", "English novelist and essayist, author of 1984.", "روائي وكاتب إنجليزي، مؤلف رواية 1984.", true],
  ["fyodor-dostoevsky", "Fyodor Dostoevsky", "فيودور دوستويفسكي", "Russian novelist who explored the depths of the human soul.", "روائي روسي غاص في أعماق النفس البشرية.", false],
  ["yuval-noah-harari", "Yuval Noah Harari", "يوفال نوح هراري", "Historian and author of Sapiens.", "مؤرخ ومؤلف كتاب العاقل.", false],
  ["james-clear", "James Clear", "جيمس كلير", "Writer on habits and human potential.", "كاتب متخصص في العادات والإمكانات البشرية.", false],
  ["ibn-khaldun", "Ibn Khaldun", "ابن خلدون", "14th-century historian and founder of sociology.", "مؤرخ من القرن الرابع عشر ومؤسس علم الاجتماع.", false],
  ["ibn-al-muqaffa", "Ibn al-Muqaffa", "ابن المقفع", "8th-century writer and translator of Kalila wa Dimna.", "كاتب ومترجم من القرن الثامن، نقل كليلة ودمنة إلى العربية.", false],
  ["antoine-de-saint-exupery", "Antoine de Saint-Exupéry", "أنطوان دو سانت إكزوبيري", "French writer and aviator, author of The Little Prince.", "كاتب وطيار فرنسي، مؤلف الأمير الصغير.", false],
] as const;

type SeedBook = {
  title: string;
  author: string;
  lang: "EN" | "AR";
  price: number;
  sale?: number;
  cats: string[];
  pages: number;
  year: number;
  publisher: string;
  stock?: number;
  featured?: boolean;
  best?: boolean;
  desc: string;
};

const books: SeedBook[] = [
  { title: "زقاق المدق", author: "naguib-mahfouz", lang: "AR", price: 12, cats: ["novels", "arabic-literature"], pages: 312, year: 1947, publisher: "دار الشروق", best: true, desc: "رواية تصوّر حياة سكان حارة شعبية في القاهرة خلال الحرب العالمية الثانية، بأحلامهم وخيباتهم." },
  { title: "الثلاثية: بين القصرين", author: "naguib-mahfouz", lang: "AR", price: 18, sale: 15, cats: ["novels", "arabic-literature", "classics"], pages: 560, year: 1956, publisher: "دار الشروق", featured: true, desc: "الجزء الأول من ثلاثية نجيب محفوظ الشهيرة، ترصد حياة أسرة السيد أحمد عبد الجواد." },
  { title: "Palace Walk", author: "naguib-mahfouz", lang: "EN", price: 17, cats: ["novels", "classics"], pages: 498, year: 1990, publisher: "Anchor", desc: "The first volume of the Nobel Prize-winning Cairo Trilogy, following the family of al-Sayyid Ahmad Abd al-Jawad." },
  { title: "The Prophet", author: "gibran-khalil-gibran", lang: "EN", price: 10, cats: ["poetry", "classics", "philosophy"], pages: 107, year: 1923, publisher: "Knopf", best: true, featured: true, desc: "Twenty-six poetic essays on love, marriage, children, work, joy and sorrow — a timeless classic." },
  { title: "النبي", author: "gibran-khalil-gibran", lang: "AR", price: 9, sale: 7, cats: ["poetry", "arabic-literature", "philosophy"], pages: 120, year: 1923, publisher: "دار الجيل", best: true, desc: "تأملات شعرية خالدة في الحب والزواج والأبناء والعمل والفرح والحزن." },
  { title: "الأجنحة المتكسرة", author: "gibran-khalil-gibran", lang: "AR", price: 8, cats: ["novels", "arabic-literature"], pages: 128, year: 1912, publisher: "دار الجيل", desc: "قصة حب حزينة تدور في بيروت، تنتقد التقاليد التي تقيّد القلب والحرية." },
  { title: "جدارية", author: "mahmoud-darwish", lang: "AR", price: 11, cats: ["poetry", "arabic-literature"], pages: 104, year: 2000, publisher: "رياض الريس", featured: true, desc: "قصيدة ملحمية كتبها درويش بعد مواجهته الموت، تأمل عميق في الحياة والفناء." },
  { title: "لا تعتذر عما فعلت", author: "mahmoud-darwish", lang: "AR", price: 10, cats: ["poetry"], pages: 160, year: 2004, publisher: "رياض الريس", desc: "مجموعة شعرية تتأمل في الذات والوطن والمنفى بلغة صافية وعميقة." },
  { title: "قصائد حب عربية", author: "nizar-qabbani", lang: "AR", price: 9, sale: 7.5, cats: ["poetry", "arabic-literature"], pages: 144, year: 1993, publisher: "منشورات نزار قباني", best: true, desc: "مختارات من أجمل قصائد نزار قباني في الحب والمرأة." },
  { title: "الرسم بالكلمات", author: "nizar-qabbani", lang: "AR", price: 9, cats: ["poetry"], pages: 136, year: 1966, publisher: "منشورات نزار قباني", desc: "ديوان شهير يجمع بين الجرأة والرقة في التعبير عن الحب." },
  { title: "ذاكرة الجسد", author: "ahlam-mosteghanemi", lang: "AR", price: 14, sale: 11, cats: ["novels", "arabic-literature"], pages: 404, year: 1993, publisher: "دار الآداب", best: true, featured: true, desc: "رواية عن الحب والوطن والذاكرة، تدور بين قسنطينة وباريس." },
  { title: "الأسود يليق بك", author: "ahlam-mosteghanemi", lang: "AR", price: 15, cats: ["novels"], pages: 336, year: 2012, publisher: "هاشيت أنطوان", best: true, desc: "قصة حب بين مغنية جزائرية شابة ورجل أعمال لبناني ثري." },
  { title: "Samarkand", author: "amin-maalouf", lang: "EN", price: 16, cats: ["novels", "history"], pages: 312, year: 1988, publisher: "Abacus", desc: "A sweeping historical novel following the lost manuscript of Omar Khayyam's Rubaiyat." },
  { title: "ليون الأفريقي", author: "amin-maalouf", lang: "AR", price: 14, cats: ["novels", "history"], pages: 400, year: 1986, publisher: "دار الفارابي", featured: true, desc: "سيرة متخيلة للرحالة حسن الوزان، من غرناطة إلى فاس والقاهرة وروما." },
  { title: "The Crusades Through Arab Eyes", author: "amin-maalouf", lang: "EN", price: 18, sale: 14, cats: ["history"], pages: 312, year: 1984, publisher: "Saqi Books", desc: "The story of the Crusades told from the perspective of Arab chroniclers." },
  { title: "موسم الهجرة إلى الشمال", author: "tayeb-salih", lang: "AR", price: 10, cats: ["novels", "arabic-literature", "classics"], pages: 176, year: 1966, publisher: "دار العودة", desc: "من أهم الروايات العربية في القرن العشرين، عن لقاء الشرق بالغرب." },
  { title: "The Alchemist", author: "paulo-coelho", lang: "EN", price: 13, sale: 10, cats: ["novels", "self-development"], pages: 208, year: 1988, publisher: "HarperOne", best: true, featured: true, desc: "A shepherd boy's journey to find treasure becomes a lesson in listening to your heart." },
  { title: "الخيميائي", author: "paulo-coelho", lang: "AR", price: 11, cats: ["novels", "self-development"], pages: 192, year: 1996, publisher: "شركة المطبوعات", best: true, desc: "رحلة الراعي سانتياغو بحثاً عن كنزه، ودرس في الإصغاء إلى القلب." },
  { title: "1984", author: "george-orwell", lang: "EN", price: 12, cats: ["novels", "classics"], pages: 328, year: 1949, publisher: "Penguin", best: true, desc: "A chilling dystopia about surveillance, truth and the power of the state." },
  { title: "Animal Farm", author: "george-orwell", lang: "EN", price: 9, cats: ["novels", "classics"], pages: 112, year: 1945, publisher: "Penguin", stock: 2, desc: "A satirical fable about revolution and the corruption of power." },
  { title: "مزرعة الحيوان", author: "george-orwell", lang: "AR", price: 8, sale: 6, cats: ["novels", "classics"], pages: 128, year: 1945, publisher: "دار المدى", desc: "حكاية رمزية ساخرة عن الثورة وفساد السلطة." },
  { title: "Crime and Punishment", author: "fyodor-dostoevsky", lang: "EN", price: 15, cats: ["novels", "classics", "philosophy"], pages: 671, year: 1866, publisher: "Vintage", desc: "A young man's crime and the psychological torment that follows." },
  { title: "الإخوة كارامازوف", author: "fyodor-dostoevsky", lang: "AR", price: 24, sale: 19, cats: ["novels", "classics", "philosophy"], pages: 1100, year: 1880, publisher: "المركز الثقافي العربي", featured: true, desc: "رائعة دوستويفسكي الأخيرة، دراما فلسفية عن الإيمان والحرية والأخلاق." },
  { title: "Sapiens: A Brief History of Humankind", author: "yuval-noah-harari", lang: "EN", price: 22, sale: 18, cats: ["history", "science"], pages: 464, year: 2014, publisher: "Harper", best: true, desc: "How Homo sapiens came to dominate the world, from the Stone Age to the present." },
  { title: "العاقل: تاريخ مختصر للنوع البشري", author: "yuval-noah-harari", lang: "AR", price: 20, cats: ["history", "science"], pages: 470, year: 2018, publisher: "دار المحيط", desc: "كيف أصبح الإنسان العاقل سيد الكوكب، من العصر الحجري إلى اليوم." },
  { title: "Atomic Habits", author: "james-clear", lang: "EN", price: 18, sale: 15, cats: ["self-development"], pages: 320, year: 2018, publisher: "Avery", best: true, featured: true, desc: "Tiny changes, remarkable results: a proven way to build good habits and break bad ones." },
  { title: "العادات الذرية", author: "james-clear", lang: "AR", price: 16, cats: ["self-development"], pages: 336, year: 2019, publisher: "مكتبة جرير", best: true, desc: "تغييرات صغيرة ونتائج مذهلة: طريقة مجرّبة لبناء عادات جيدة والتخلص من السيئة." },
  { title: "مقدمة ابن خلدون", author: "ibn-khaldun", lang: "AR", price: 25, cats: ["history", "philosophy", "classics"], pages: 720, year: 1377, publisher: "دار الفكر", desc: "العمل المؤسس لعلم الاجتماع وفلسفة التاريخ." },
  { title: "The Little Prince", author: "antoine-de-saint-exupery", lang: "EN", price: 9, cats: ["children", "classics"], pages: 96, year: 1943, publisher: "Harcourt", featured: true, desc: "A pilot stranded in the desert meets a young prince from a tiny asteroid." },
  { title: "الأمير الصغير", author: "antoine-de-saint-exupery", lang: "AR", price: 8, cats: ["children", "classics"], pages: 112, year: 1943, publisher: "دار المنى", best: true, desc: "طيار تائه في الصحراء يلتقي أميراً صغيراً جاء من كويكب بعيد." },
  { title: "كليلة ودمنة للأطفال", author: "ibn-al-muqaffa", lang: "AR", price: 7, cats: ["children"], pages: 80, year: 2015, publisher: "دار الحدائق", stock: 0, desc: "حكايات مصوّرة على ألسنة الحيوانات تحمل حكماً وقيماً للصغار." },
  { title: "Disordered World", author: "amin-maalouf", lang: "EN", price: 15, cats: ["philosophy", "history"], pages: 288, year: 2009, publisher: "Bloomsbury", desc: "An essay on the crisis of civilizations and the need for a new global vision." },
];

function slugify(s: string) {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\s_:]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const zones: ["LB" | "SY", string, string, number][] = [
  ["LB", "Beirut", "بيروت", 3],
  ["LB", "Mount Lebanon", "جبل لبنان", 3.5],
  ["LB", "Tripoli & North", "طرابلس والشمال", 4],
  ["LB", "Sidon", "صيدا", 4],
  ["LB", "Tyre & South", "صور والجنوب", 5],
  ["LB", "Nabatieh", "النبطية", 5],
  ["LB", "Zahle & Bekaa", "زحلة والبقاع", 5],
  ["LB", "Baalbek-Hermel", "بعلبك الهرمل", 6],
  ["LB", "Akkar", "عكار", 6],
  ["SY", "Damascus", "دمشق", 5],
  ["SY", "Rif Dimashq", "ريف دمشق", 6],
  ["SY", "Homs", "حمص", 6],
  ["SY", "Hama", "حماة", 7],
  ["SY", "Aleppo", "حلب", 8],
  ["SY", "Latakia", "اللاذقية", 7],
  ["SY", "Tartus", "طرطوس", 7],
  ["SY", "Daraa", "درعا", 7],
  ["SY", "Sweida", "السويداء", 7],
];

async function main() {
  console.log("Seeding ErqaBooks…");

  // Admin
  const email = (process.env.ADMIN_EMAIL ?? "admin@erqabooks.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";
  await db.user.upsert({
    where: { email },
    create: { email, name: "ErqaBooks Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
    update: { role: "ADMIN" },
  });

  // Categories
  const catIds = new Map<string, string>();
  for (const [i, [slug, nameEn, nameAr]] of categories.entries()) {
    const c = await db.category.upsert({
      where: { slug },
      create: { slug, nameEn, nameAr, sortOrder: i },
      update: { nameEn, nameAr, sortOrder: i },
    });
    catIds.set(slug, c.id);
  }

  // Authors
  const authorIds = new Map<string, string>();
  for (const [slug, nameEn, nameAr, bioEn, bioAr, featured] of authors) {
    const a = await db.author.upsert({
      where: { slug },
      create: { slug, nameEn, nameAr, bioEn, bioAr, featured },
      update: { nameEn, nameAr, bioEn, bioAr, featured },
    });
    authorIds.set(slug, a.id);
  }

  // Books (createdAt staggered so "New Arrivals" has a natural order)
  const now = Date.now();
  for (const [i, b] of books.entries()) {
    const slug = slugify(b.title);
    const data = {
      title: b.title,
      description: b.desc,
      language: b.lang,
      priceCents: Math.round(b.price * 100),
      salePriceCents: b.sale ? Math.round(b.sale * 100) : null,
      stock: b.stock ?? 10 + ((i * 7) % 25),
      pages: b.pages,
      publishedYear: b.year,
      publisher: b.publisher,
      isbn: `978${String(1000000000 + i * 7919).slice(0, 10)}`,
      authorId: authorIds.get(b.author)!,
      isFeatured: !!b.featured,
      isBestSeller: !!b.best,
      soldCount: b.best ? 50 + ((i * 13) % 80) : (i * 5) % 30,
    };
    const book = await db.book.upsert({
      where: { slug },
      create: { slug, ...data, createdAt: new Date(now - i * 36e5 * 20) },
      update: data,
    });
    await db.bookCategory.deleteMany({ where: { bookId: book.id } });
    await db.bookCategory.createMany({
      data: b.cats.map((c) => ({ bookId: book.id, categoryId: catIds.get(c)! })),
    });
  }

  // Banners
  if ((await db.banner.count()) === 0) {
    await db.banner.createMany({
      data: [
        {
          titleEn: "Stories that stay with you",
          titleAr: "حكايات تبقى معك",
          subtitleEn: "Discover Arabic and English books, delivered to your door across Lebanon & Syria.",
          subtitleAr: "اكتشف كتباً عربية وإنجليزية تصلك إلى باب بيتك في لبنان وسوريا.",
          ctaEn: "Shop now",
          ctaAr: "تسوّق الآن",
          link: "/shop",
          sortOrder: 0,
        },
        {
          titleEn: "Up to 25% off selected titles",
          titleAr: "خصومات حتى 25٪ على عناوين مختارة",
          subtitleEn: "Classics, poetry and best sellers at special prices — while stocks last.",
          subtitleAr: "كلاسيكيات وشعر وأكثر الكتب مبيعاً بأسعار مميزة، حتى نفاد الكمية.",
          ctaEn: "See the offers",
          ctaAr: "شاهد العروض",
          link: "/shop?sale=1",
          sortOrder: 1,
        },
        {
          titleEn: "The poets of love and homeland",
          titleAr: "شعراء الحب والوطن",
          subtitleEn: "Gibran, Darwish, Qabbani and more — the voices that shaped Arabic poetry.",
          subtitleAr: "جبران ودرويش وقباني وغيرهم، أصوات صنعت الشعر العربي.",
          ctaEn: "Explore poetry",
          ctaAr: "اكتشف الشعر",
          link: "/shop?category=poetry",
          sortOrder: 2,
        },
      ],
    });
  }

  // Delivery zones
  if ((await db.deliveryZone.count()) === 0) {
    await db.deliveryZone.createMany({
      data: zones.map(([country, nameEn, nameAr, fee], i) => ({
        country,
        nameEn,
        nameAr,
        feeCents: Math.round(fee * 100),
        sortOrder: i,
      })),
    });
  }

  // Sample coupon
  await db.coupon.upsert({
    where: { code: "WELCOME10" },
    create: { code: "WELCOME10", type: "PERCENT", value: 10, minOrderCents: 1500 },
    update: {},
  });

  console.log(`Done. Admin login: ${email} / ${process.env.ADMIN_PASSWORD ? "(from ADMIN_PASSWORD)" : password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
