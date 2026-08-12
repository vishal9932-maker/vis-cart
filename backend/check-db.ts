import { PrismaClient } from '@prisma/client';
import fs from 'fs';
const prisma = new PrismaClient();
async function main() {
    let out = '';
    const products = await prisma.product.findMany({
        include: { category: true, store: true }
    });
    out += '--- PRODUCTS ---\n';
    for (const p of products) {
        out += `Product ID: ${p.id}\n`;
        out += `  Name: ${p.name}\n`;
        out += `  Slug: ${p.slug}\n`;
        out += `  Price: ${p.price}\n`;
        out += `  Description: ${p.description}\n`;
        out += `  Category ID: ${p.categoryId}\n`;
        out += `  Category Name: ${p.category?.name}\n`;
        out += `  Category Slug: ${p.category?.slug}\n`;
    }

    const categories = await prisma.category.findMany();
    out += '--- CATEGORIES ---\n';
    for (const c of categories) {
        out += `Category ID: ${c.id}\n`;
        out += `  Name: ${c.name}\n`;
        out += `  Slug: ${c.slug}\n`;
    }
    fs.writeFileSync('check-db.log', out, 'utf-8');
}
main().catch(console.error).finally(() => prisma.$disconnect());
