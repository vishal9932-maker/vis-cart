const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
    const store = await prisma.store.findFirst();
    const category = await prisma.category.findFirst();

    console.log("Using Store ID:", store.id);
    console.log("Using Category ID:", category.id);

    try {
        const product = await prisma.product.create({
            data: {
                name: "Test Laptop",
                slug: "test-laptop-" + Date.now(),
                description: "Test description",
                price: 999.00,
                sku: "TEST-SKU-" + Date.now(),
                stock: 10,
                storeId: store.id,
                categoryId: category.id,
                images: {
                    create: [{ url: "https://example.com/image.jpg", order: 0 }]
                }
            }
        });
        console.log("Created successfully in DB:", product.id);
    } catch (err) {
        console.error("DB Create Error:", err);
    }
}

run().finally(() => prisma.$disconnect());
