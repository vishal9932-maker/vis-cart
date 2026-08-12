import { PrismaClient, Role, OrderStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database started...');

    // Reset database (optional but useful for fresh seed)
    await prisma.auditLog.deleteMany({});
    await prisma.review.deleteMany({});
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.payment.deleteMany({});
    await prisma.inventoryMovement.deleteMany({});
    await prisma.warehouse.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.wishlist.deleteMany({});
    await prisma.productImage.deleteMany({});
    await prisma.productVariant.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.store.deleteMany({});
    await prisma.category.deleteMany({});
    await prisma.brand.deleteMany({});
    await prisma.profile.deleteMany({});
    await prisma.address.deleteMany({});
    await prisma.user.deleteMany({});

    console.log('Cleared existing data.');

    // 1. Create Users
    const passwordHash = await bcrypt.hash('admin123', 10);
    const sellerHash = await bcrypt.hash('seller123', 10);
    const customerHash = await bcrypt.hash('visitor123', 10);

    const admin = await prisma.user.create({
        data: {
            email: 'admin@viscart.com',
            password: passwordHash,
            role: Role.SUPERADMIN,
            isActive: true,
            isEmailVerified: true,
            profile: {
                create: {
                    firstName: 'Nova',
                    lastName: 'Admin',
                },
            },
        },
    });

    const seller = await prisma.user.create({
        data: {
            email: 'seller@viscart.com',
            password: sellerHash,
            role: Role.SELLER,
            isActive: true,
            isEmailVerified: true,
            profile: {
                create: {
                    firstName: 'Apex',
                    lastName: 'Store Owner',
                },
            },
        },
    });

    const customer = await prisma.user.create({
        data: {
            email: 'visitor@viscart.com',
            password: customerHash,
            role: Role.CUSTOMER,
            isActive: true,
            isEmailVerified: true,
            profile: {
                create: {
                    firstName: 'John',
                    lastName: 'Doe',
                },
            },
            cart: {
                create: {},
            },
        },
    });

    console.log('Seeded users.');

    // 2. Create Addresses
    await prisma.address.create({
        data: {
            userId: customer.id,
            title: 'Home Address',
            street: '123 Main Street',
            city: 'Chennai',
            state: 'Tamil Nadu',
            postalCode: '600001',
            country: 'India',
            isDefault: true,
        },
    });

    // 3. Create Store
    const store = await prisma.store.create({
        data: {
            ownerId: seller.id,
            name: 'Apex Goods Store',
            slug: 'apex-goods',
            description: 'Your premier destination for high-end electronics and audio gear.',
            logo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop',
            banner: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=800&h=300&fit=crop',
            isVerified: true,
            rating: 4.8,
        },
    });

    console.log('Seeded store.');

    // 4. Create Brands
    const brandApple = await prisma.brand.create({
        data: { name: 'Apple', slug: 'apple', description: 'Premium smartphones and laptops' },
    });
    const brandSony = await prisma.brand.create({
        data: { name: 'Sony', slug: 'sony', description: 'High-end audio and entertainment devices' },
    });
    const brandBose = await prisma.brand.create({
        data: { name: 'Bose', slug: 'bose', description: 'Superior noise cancelling sound systems' },
    });

    // 5. Create Categories
    const catElectronics = await prisma.category.create({
        data: { name: 'Electronics', slug: 'electronics', description: 'All kinds of gadgets' },
    });
    const catAudio = await prisma.category.create({
        data: { name: 'Audio & Sound', slug: 'audio', description: 'Headphones, Speakers and Earbuds', parentId: catElectronics.id },
    });
    const catSmartphones = await prisma.category.create({
        data: { name: 'Smartphones', slug: 'smartphones', description: 'Mobile phones and handhelds', parentId: catElectronics.id },
    });
    const catLaptops = await prisma.category.create({
        data: { name: 'Laptops', slug: 'laptops', description: 'Workstations and notebooks', parentId: catElectronics.id },
    });

    console.log('Seeded brands & categories.');

    // 6. Create Products
    const p1 = await prisma.product.create({
        data: {
            name: 'iPhone 16 Pro Max',
            slug: 'iphone-16-pro-max',
            description: 'The latest flagship Apple iPhone with titanium design, advanced cameras, and supercharged A18 Pro chip.',
            price: 144900.00,
            compareAtPrice: 149900.00,
            sku: 'AP-IP16PM-256-TI',
            stock: 50,
            isApproved: true,
            isActive: true,
            storeId: store.id,
            categoryId: catSmartphones.id,
            brandId: brandApple.id,
            images: {
                create: [
                    { url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=500&fit=crop', order: 0 },
                    { url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500&fit=crop', order: 1 }
                ]
            },
        },
    });

    const p2 = await prisma.product.create({
        data: {
            name: 'Sony WH-1000XM5',
            slug: 'sony-wh1000xm5',
            description: 'Industry-leading noise cancelling wireless headphones with exceptional sound clarity and 30-hour battery life.',
            price: 29990.00,
            compareAtPrice: 34990.00,
            sku: 'SN-WH5-BLK',
            stock: 120,
            isApproved: true,
            isActive: true,
            storeId: store.id,
            categoryId: catAudio.id,
            brandId: brandSony.id,
            images: {
                create: [
                    { url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&fit=crop', order: 0 },
                ]
            },
        },
    });

    const p3 = await prisma.product.create({
        data: {
            name: 'MacBook Pro 16" M4 Max',
            slug: 'macbook-pro-16-m4-max',
            description: 'The ultimate production workstation laptop featuring the groundbreaking Apple M4 Max system-on-chip.',
            price: 349900.00,
            compareAtPrice: 359900.00,
            sku: 'AP-MBP16-M4M-48-1TB',
            stock: 15,
            isApproved: true,
            isActive: true,
            storeId: store.id,
            categoryId: catLaptops.id,
            brandId: brandApple.id,
            images: {
                create: [
                    { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&fit=crop', order: 0 },
                ]
            },
        },
    });

    console.log('Seeded products.');

    // 7. Seeding Product Variants
    await prisma.productVariant.create({
        data: {
            productId: p1.id,
            name: 'Natural Titanium / 256GB',
            price: 144900.00,
            stock: 25,
            sku: 'AP-IP16PM-256-TI-NT',
            options: { color: 'Natural Titanium', storage: '256GB' },
        }
    });
    await prisma.productVariant.create({
        data: {
            productId: p1.id,
            name: 'Desert Titanium / 256GB',
            price: 144900.00,
            stock: 25,
            sku: 'AP-IP16PM-256-TI-DT',
            options: { color: 'Desert Titanium', storage: '256GB' },
        }
    });

    // 8. Seeding reviews
    await prisma.review.create({
        data: {
            productId: p1.id,
            userId: customer.id,
            rating: 5,
            comment: 'Superb handset! The titanium finish feels premium and the battery life easily crossed 2 days.',
            isVerifiedPurchase: true,
        }
    });

    // 9. Seeding warehouse
    const warehouse = await prisma.warehouse.create({
        data: {
            name: 'Chennai Central Warehouse',
            address: 'Industrial Area Phase 2, Chennai, India',
            contactEmail: 'chennai-wh@novacart.com',
            contactPhone: '+919876543210',
        }
    });

    // 10. Seeding audit logs
    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: 'INIT_SYSTEM',
            details: 'Initial database system seed completed.',
            ipAddress: '127.0.0.1',
        }
    });

    console.log('Database Seeding Successful!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
