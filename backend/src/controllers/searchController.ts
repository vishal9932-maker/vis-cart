import { Request, Response, NextFunction } from 'express';
import prisma from '../services/db.js';

const mockProducts = [
  { id: 'prod-iphone15', name: 'iPhone 15 Pro Max (Titanium)', slug: 'iphone-15-pro-max-titanium', price: 139900, category: 'smartphones', brand: 'Apple', description: 'Experience titanium strength, the groundbreaking A17 Pro chip.', sku: 'IPH15PM-TIT-256' },
  { id: 'prod-iphone16', name: 'iPhone 16 Pro Max (256GB)', slug: 'iphone-16-pro-max', price: 144900, category: 'smartphones', brand: 'Apple', description: 'The latest flagship Apple iPhone with titanium design.', sku: 'AP-IP16PM-256-TI' },
  { id: 'prod-macbookpro', name: 'MacBook Pro M3 Max 16"', slug: 'macbook-pro-m3-max-16', price: 349900, category: 'laptops', brand: 'Apple', description: 'The ultimate creator laptop with M3 Max chip.', sku: 'MBP16M3MX-48G-1T' },
  { id: 'prod-macbookpro16', name: 'MacBook Pro 16" M4 Max', slug: 'macbook-pro-16-m4-max', price: 349900, category: 'laptops', brand: 'Apple', description: 'The ultimate production workstation laptop.', sku: 'AP-MBP16-M4M-48-1TB' },
  { id: 'prod-sonych720n', name: 'Sony WH-CH720N Noise Cancel Headphones', slug: 'sony-wh-ch720n-noise-cancel-headphones', price: 9990, category: 'audio', brand: 'Sony', description: 'Digital noise cancellation with 35-hour battery.', sku: 'SON-CH720-ANC' },
  { id: 'prod-sonywh1000', name: 'Sony WH-1000XM5 Wireless ATC', slug: 'sony-wh1000xm5', price: 29990, category: 'audio', brand: 'Sony', description: 'Industry-leading noise cancelling wireless headphones.', sku: 'SN-WH5-BLK' },
  { id: 'prod-rogally', name: 'ASUS ROG Ally (AMD Z1 Extreme)', slug: 'asus-rog-ally-amd-z1-extreme', price: 59990, category: 'gaming', brand: 'ASUS', description: 'Play Windows games anywhere with AMD Ryzen Z1 Extreme.', sku: 'ASU-ROG-ALLY-Z1E' },
  { id: 'prod-rogallyz1', name: 'ASUS ROG Ally AMD Z1 Extreme', slug: 'asus-rog-ally-amd-z1-extreme', price: 59990, category: 'gaming', brand: 'ASUS', description: 'Handheld console with AMD Ryzen Z1 Extreme.', sku: 'ASU-ROG-ALLY-Z1E' },
  { id: 'prod-boseqcultra', name: 'Bose QuietComfort Ultra ANC', slug: 'bose-quietcomfort-ultra', price: 35900, category: 'audio', brand: 'Bose', description: 'Bose spatial audio immersive headphones.', sku: 'BS-QC-ULTRA' },
  { id: 'prod-watchultra2', name: 'Apple Watch Ultra 2 (Alpine)', slug: 'apple-watch-ultra-2', price: 89900, category: 'wearables', brand: 'Apple', description: 'Rugged Apple Watch with dual-frequency GPS.', sku: 'AP-WAT-ULTRA2' },
];

export const searchProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { q, category, brand, minPrice, maxPrice, sort, page = '1', limit = '20' } = req.query;
    let results: any[] = [];

    try {
      const where: any = { isActive: true };
      if (q) {
        const search = q as string;
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
          { brand: { name: { contains: search, mode: 'insensitive' } } },
          { category: { name: { contains: search, mode: 'insensitive' } } },
        ];
      }
      if (category) where.category = { slug: category as string };
      if (brand) where.brand = { slug: brand as string };
      if (minPrice || maxPrice) {
        where.price = {};
        if (minPrice) where.price.gte = parseFloat(minPrice as string);
        if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
      }

      const orderBy: any = {};
      if (sort === 'price_asc') orderBy.price = 'asc';
      else if (sort === 'price_desc') orderBy.price = 'desc';
      else if (sort === 'rating') orderBy.rating = 'desc';
      else orderBy.createdAt = 'desc';

      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
      results = await prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: parseInt(limit as string),
        include: {
          category: { select: { name: true, slug: true } },
          brand: { select: { name: true, slug: true } },
          images: { take: 1, orderBy: { order: 'asc' } },
        }
      });
    } catch (dbErr) {
      console.warn('DB search unavailable, using mock search');
    }

    if (results.length === 0) {
      const searchTerm = ((q as string) || '').toLowerCase();
      results = mockProducts.filter(p => {
        if (searchTerm && !p.name.toLowerCase().includes(searchTerm) && !p.description.toLowerCase().includes(searchTerm) && !p.sku.toLowerCase().includes(searchTerm) && !p.brand.toLowerCase().includes(searchTerm) && !p.category.toLowerCase().includes(searchTerm)) return false;
        if (category && p.category !== category) return false;
        if (brand && p.brand.toLowerCase() !== (brand as string).toLowerCase()) return false;
        if (minPrice && p.price < parseFloat(minPrice as string)) return false;
        if (maxPrice && p.price > parseFloat(maxPrice as string)) return false;
        return true;
      });
    }

    const totalCount = results.length;
    res.status(200).json({
      status: 'success',
      results: totalCount,
      products: results,
      page: parseInt(page as string),
      totalPages: Math.ceil(totalCount / parseInt(limit as string))
    });
  } catch (error) {
    next(error);
  }
};

export const searchSuggestions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { q } = req.query;
    if (!q || (q as string).trim().length < 1) {
      res.status(200).json({ status: 'success', suggestions: [] });
      return;
    }

    const query = (q as string).toLowerCase();
    let suggestions: string[] = [];

    try {
      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          name: { contains: query }
        },
        select: { name: true },
        take: 8
      });
      suggestions = products.map(p => p.name);
    } catch (dbErr) {
      suggestions = mockProducts
        .filter(p => p.name.toLowerCase().includes(query))
        .map(p => p.name);
    }

    res.status(200).json({ status: 'success', suggestions });
  } catch (error) {
    next(error);
  }
};