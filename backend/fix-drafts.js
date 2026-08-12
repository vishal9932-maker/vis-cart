const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const all = await prisma.product.findMany({
        select: { id: true, name: true, sku: true, isActive: true, isApproved: true, stock: true }
    });
    all.forEach(x => {
        console.log(`${x.name} | SKU: ${x.sku} | isActive: ${x.isActive} | isApproved: ${x.isApproved} | stock: ${x.stock}`);
    });

    // Fix any that are draft
    const fixed = await prisma.product.updateMany({
        where: { OR: [{ isActive: false }, { isApproved: false }] },
        data: { isActive: true, isApproved: true }
    });
    console.log(`\nFixed ${fixed.count} draft product(s)`);

    // Show final state
    const after = await prisma.product.findMany({
        select: { name: true, isActive: true, isApproved: true, stock: true }
    });
    console.log('\nFinal state:');
    after.forEach(x => {
        console.log(`  ${x.name}: isActive=${x.isActive}, isApproved=${x.isApproved}, stock=${x.stock}`);
    });
}

main().catch(console.error).finally(() => prisma.$disconnect());
