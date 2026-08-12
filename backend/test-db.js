const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function run() {
    const users = await prisma.user.findMany({ include: { profile: true } });
    const stores = await prisma.store.findMany();
    const categories = await prisma.category.findMany();
    const products = await prisma.product.findMany();

    let output = '';
    output += `Users in DB:\n${JSON.stringify(users, null, 2)}\n\n`;
    output += `Stores in DB:\n${JSON.stringify(stores, null, 2)}\n\n`;
    output += `Categories in DB:\n${JSON.stringify(categories, null, 2)}\n\n`;
    output += `Products in DB:\n${JSON.stringify(products, null, 2)}\n\n`;

    fs.writeFileSync('db-output.txt', output);
    console.log("DB diagnostic written to db-output.txt");
}

run().catch(err => {
    fs.writeFileSync('db-output.txt', err.stack || err.message);
}).finally(() => prisma.$disconnect());
