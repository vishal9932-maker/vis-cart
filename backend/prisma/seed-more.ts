import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const categoryDefinitions = [
    { name: 'Mobiles', slug: 'mobiles', desc: 'Smartphones and cell phones' },
    { name: 'Laptops', slug: 'laptops', desc: 'Workstation laptops and ultrabooks' },
    { name: 'Computers', slug: 'computers', desc: 'Desktop computers and monitors' },
    { name: 'Electronics', slug: 'electronics', desc: 'Smart gadgets and home electronics' },
    { name: 'Smart Watches', slug: 'smart-watches', desc: 'Wearable fitness trackers and smart watches' },
    { name: 'Headphones', slug: 'headphones', desc: 'Over-ear and in-ear audio equipment' },
    { name: 'Cameras', slug: 'cameras', desc: 'DSLR, mirrorless cameras and action cams' },
    { name: 'Gaming', slug: 'gaming', desc: 'Gaming consoles, PCs, and accessories' },
    { name: 'Fashion Men', slug: 'fashion-men', desc: 'Clothing, shirts, and jeans for men' },
    { name: 'Fashion Women', slug: 'fashion-women', desc: 'Clothing, dresses, and tops for women' },
    { name: 'Shoes', slug: 'shoes', desc: 'Sneakers, formal shoes, and sports footwear' },
    { name: 'Bags', slug: 'bags', desc: 'Backpacks, luggage, and handbags' },
    { name: 'Beauty', slug: 'beauty', desc: 'Skincare, makeup, and grooming products' },
    { name: 'Health', slug: 'health', desc: 'Supplements, health monitors, and fitness gear' },
    { name: 'Grocery', slug: 'grocery', desc: 'Daily essentials, snacks, and beverages' },
    { name: 'Kitchen', slug: 'kitchen', desc: 'Cookware, cutlery, and kitchen storage' },
    { name: 'Home Appliances', slug: 'home-appliances', desc: 'Refrigerators, washing machines, and ACs' },
    { name: 'Furniture', slug: 'furniture', desc: 'Beds, sofas, dining tables, and chairs' },
    { name: 'Books', slug: 'books', desc: 'Fiction, non-fiction, academic, and kids books' },
    { name: 'Sports', slug: 'sports', desc: 'Outdoor games, gym equipment, and fitness accessories' },
    { name: 'Toys', slug: 'toys', desc: 'Educational toys, board games, and action figures' },
    { name: 'Baby Products', slug: 'baby-products', desc: 'Diapers, baby food, and strollers' },
    { name: 'Office Supplies', slug: 'office-supplies', desc: 'Stationery, calculators, and notebooks' },
    { name: 'Automotive', slug: 'automotive', desc: 'Car accessories, cleaning kits, and spare parts' }
];

const brandNames = [
    'Apple', 'Samsung', 'Sony', 'ASUS', 'Bose', 'Dell', 'HP', 'Nike', 'Adidas',
    'boAt', 'OnePlus', 'Fossil', 'Canon', 'Philips', 'LG', 'Lenovo', 'Logitech',
    'Intel', 'AMD', 'Puma', 'Realme', 'Xiaomi', 'Panasonic', 'Godrej'
];

// Product template generator helper
function generateProductsForCategory(categorySlug: string, categoryId: string, storeId: string, brandsMap: Record<string, string>) {
    const productsList: any[] = [];

    const getBrandId = (name: string) => brandsMap[name] || brandsMap['Apple'];

    let placeholderImg = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&fit=crop';

    if (categorySlug === 'mobiles') {
        placeholderImg = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&fit=crop';
    } else if (categorySlug === 'laptops') {
        placeholderImg = 'https://images.unsplash.com/photo-1496181130204-755241524eab?w=500&fit=crop';
    } else if (categorySlug === 'headphones') {
        placeholderImg = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop';
    } else if (categorySlug === 'shoes') {
        placeholderImg = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&fit=crop';
    } else if (categorySlug === 'sports') {
        placeholderImg = 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&fit=crop';
    }

    // Create 5 items per category
    for (let i = 1; i <= 5; i++) {
        const itemNum = i;
        const name = `${categorySlug.charAt(0).toUpperCase() + categorySlug.slice(1).replace('-', ' ')} Pro ${itemNum}`;
        const slug = `${categorySlug}-pro-${itemNum}-${Math.floor(Math.random() * 1000)}`;
        const brandName = brandNames[Math.floor(Math.random() * brandNames.length)];
        const price = Math.floor(Math.random() * 45000) + 999;
        const compareAtPrice = price + Math.floor(Math.random() * 15000) + 199;
        const sku = `${categorySlug.slice(0, 3).toUpperCase()}-PRO-${itemNum}-${Date.now().toString().slice(-4)}-${i}`;

        productsList.push({
            name,
            slug,
            description: `Premium ${name} of excellent quality. Fully custom made with authentic detailing and durable materials for outstanding customer satisfaction. Highly rated and recommended choice.`,
            price,
            compareAtPrice,
            sku,
            stock: Math.floor(Math.random() * 150) + 10,
            isApproved: true,
            isActive: true,
            storeId,
            categoryId,
            brandId: getBrandId(brandName),
            imageUrl: placeholderImg
        });
    }

    return productsList;
}

async function main() {
    console.log('Starting seed-more script...');

    // 1. Get or create the store
    let store = await prisma.store.findFirst();
    if (!store) {
        // create a seller user first
        const sellerHash = await bcrypt.hash('seller123', 10);
        const seller = await prisma.user.create({
            data: {
                email: 'seller-new@novacart.com',
                password: sellerHash,
                role: Role.SELLER,
                isActive: true,
                isEmailVerified: true,
                profile: { create: { firstName: 'Mani', lastName: 'Store' } }
            }
        });
        store = await prisma.store.create({
            data: {
                ownerId: seller.id,
                name: 'Apex Goods Store',
                slug: 'apex-goods',
                description: 'Seeded electronic store',
                rating: 4.8
            }
        });
    }

    // 2. Create Brands
    const brandsMap: Record<string, string> = {};
    for (const bName of brandNames) {
        const slug = bName.toLowerCase();
        let dbBrand = await prisma.brand.findUnique({ where: { slug } });
        if (!dbBrand) {
            dbBrand = await prisma.brand.create({
                data: { name: bName, slug, description: `${bName} products` }
            });
        }
        brandsMap[bName] = dbBrand.id;
    }

    // 3. Create Categories
    const categoriesMap: Record<string, string> = {};
    for (const catDef of categoryDefinitions) {
        let dbCat = await prisma.category.findUnique({ where: { slug: catDef.slug } });
        if (!dbCat) {
            dbCat = await prisma.category.create({
                data: { name: catDef.name, slug: catDef.slug, description: catDef.desc }
            });
        }
        categoriesMap[catDef.slug] = dbCat.id;
    }

    // 4. Generate & Insert Products
    console.log('Generating 120 products across categories...');
    let totalSeeded = 0;
    for (const catDef of categoryDefinitions) {
        const catId = categoriesMap[catDef.slug];
        const productsData = generateProductsForCategory(catDef.slug, catId, store.id, brandsMap);

        for (const pData of productsData) {
            const { imageUrl, ...rest } = pData;
            // Check if product already exists
            const existing = await prisma.product.findUnique({ where: { sku: rest.sku } });
            if (!existing) {
                await prisma.product.create({
                    data: {
                        ...rest,
                        images: {
                            create: [
                                { url: imageUrl, order: 0 }
                            ]
                        }
                    }
                });
                totalSeeded++;
            }
        }
    }

    console.log(`Successfully seeded ${totalSeeded} new products!`);
}

main()
    .catch(err => {
        console.error(err);
        throw err;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
