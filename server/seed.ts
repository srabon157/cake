import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {
  CategoryModel,
  DeliveryAreaModel,
  ProductModel,
  ReviewModel,
  UserModel,
  WebsiteSettingsModel,
} from './models/index.ts';

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error('Set a valid MONGODB_URI in .env before running npm run seed.');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas for seeding...');

  // 1. Settings
  await WebsiteSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true }
  );

  // 2. Admin User (only create if not already present; never overwrite existing password)
  const adminEmail = (process.env.ADMIN_EMAIL || 'bushraaktar0011@gmail.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_FULL_NAME || 'admin';
  const existingAdmin = await UserModel.findOne({ email: adminEmail });
  if (!existingAdmin) {
    if (!adminPassword) {
      throw new Error('ADMIN_PASSWORD must be set in .env to create the initial admin user.');
    }
    const hash = await bcrypt.hash(adminPassword, 10);
    await UserModel.create({
      email: adminEmail,
      password_hash: hash,
      full_name: adminName,
      role: 'admin',
    });
    console.log(`Created initial admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user already exists: ${adminEmail}`);
  }

  // 3. Categories
  const categoryInputs = [
    { name: 'Birthday Cakes', slug: 'birthday-cakes', image_url: '/images/gallery-floral-cake.jpg', sort_order: 1 },
    { name: 'Chocolate Cakes', slug: 'chocolate-cakes', image_url: '/images/gallery-chocolate-velvet.jpg', sort_order: 2 },
    { name: 'Vanilla Cakes', slug: 'vanilla-cakes', image_url: '/images/editorial-atelier.jpg', sort_order: 3 },
    { name: 'Red Velvet Cakes', slug: 'red-velvet-cakes', image_url: '/images/gallery-chocolate-velvet.jpg', sort_order: 4 },
    { name: 'Anniversary Cakes', slug: 'anniversary-cakes', image_url: '/images/gallery-floral-cake.jpg', sort_order: 5 },
    { name: 'Wedding Cakes', slug: 'wedding-cakes', image_url: '/images/og-banner.jpg', sort_order: 6 },
    { name: 'Cupcakes', slug: 'cupcakes', image_url: '/images/editorial-atelier.jpg', sort_order: 7 },
    { name: 'Special Occasion Cakes', slug: 'special-occasion-cakes', image_url: '/images/og-banner.jpg', sort_order: 8 },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoryInputs) {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug: c.slug },
      { $setOnInsert: { ...c, is_visible: true } },
      { upsert: true, new: true }
    );
    catMap.set(c.slug, String(doc._id));
  }

  // 4. Dhaka Delivery Areas
  const areas = [
    ['Dhanmondi', 100, 1],
    ['Jhigatola', 80, 2],
    ['Kalabagan', 100, 3],
    ['Lalmatia', 100, 4],
    ['Mohammadpur', 120, 5],
    ['Green Road / Panthapath', 120, 6],
    ['Gulshan', 180, 7],
    ['Banani', 170, 8],
    ['Baridhara', 190, 9],
    ['Bashundhara R/A', 200, 10],
    ['Mirpur', 160, 11],
    ['Uttara', 220, 12],
  ] as const;

  for (const [name, charge, sort] of areas) {
    await DeliveryAreaModel.findOneAndUpdate(
      { name },
      { $setOnInsert: { name, city: 'Dhaka', delivery_charge: charge, sort_order: sort, is_active: true } },
      { upsert: true }
    );
  }

  // 5. 16 Signature Cakes (only seed if database has 0 products)
  const existingProductCount = await ProductModel.countDocuments();
  if (existingProductCount === 0) {
  const cakes = [
    ['birthday-cakes', 'Lavender Blossom Berry Cake', 'lavender-blossom-berry-cake', 'Delicate lavender Swiss buttercream layered with fresh strawberries and vanilla bean sponge.', 1850, 1650, '/images/gallery-floral-cake.jpg', true, true],
    ['chocolate-cakes', 'Royal Belgian Truffle Noir', 'royal-belgian-truffle-noir', 'Rich 54% Belgian dark chocolate sponge finished in glossy ganache and crimson berries.', 2100, null, '/images/gallery-chocolate-velvet.jpg', true, true],
    ['red-velvet-cakes', 'Velvet Rose Cream Cheese', 'velvet-rose-cream-cheese', 'Buttery crimson cocoa sponge paired with whipped Madagascar vanilla cream cheese frosting.', 1950, 1790, '/images/gallery-chocolate-velvet.jpg', true, true],
    ['anniversary-cakes', 'Pastel Peony Two-Tier Couture', 'pastel-peony-two-tier-couture', 'Romantic two-tier pastel rose and lilac celebration cake with edible gold leaf accents.', 4600, null, '/images/editorial-atelier.jpg', true, false],
    ['vanilla-cakes', 'Madagascar Chantilly Cloud', 'madagascar-chantilly-cloud', 'Feather-light vanilla bean sponge veiled in whipped mascarpone cream and seasonal fruit.', 1550, null, '/images/editorial-atelier.jpg', false, true],
    ['cupcakes', 'Lilac Swirl Gourmet Cupcake Box (12 pcs)', 'lilac-swirl-gourmet-cupcake-box', 'Twelve assorted couture cupcakes topped with pastel swirls, berries, and crisp pearls.', 1450, 1290, '/images/gallery-floral-cake.jpg', true, false],
    ['birthday-cakes', 'Strawberry Shortcake Dream', 'strawberry-shortcake-dream', 'Airy sponge layered with macerated strawberries and whipped chantilly cream.', 1750, null, '/images/gallery-floral-cake.jpg', true, false],
    ['chocolate-cakes', 'Hazelnut Praline Mocha Torte', 'hazelnut-praline-mocha-torte', 'Roasted hazelnut crunch folded into espresso chocolate ganache.', 2250, 2050, '/images/gallery-chocolate-velvet.jpg', false, true],
    ['wedding-cakes', 'Ivory Silk Three-Tier Reception Cake', 'ivory-silk-three-tier-reception-cake', 'Grand three-tier wedding centerpiece adorned with sugar pearls and pastel florals.', 8900, null, '/images/og-banner.jpg', true, false],
    ['special-occasion-cakes', 'Lotus Biscoff Caramel Crown', 'lotus-biscoff-caramel-crown', 'Warm spiced caramel sponge with whipped Biscoff buttercream and drip.', 1980, null, '/images/editorial-atelier.jpg', false, true],
    ['birthday-cakes', 'Blush Pink Pearl Celebration', 'blush-pink-pearl-celebration', 'Soft pastel pink buttercream with hand-placed ivory sugar pearls.', 1690, null, '/images/og-banner.jpg', true, false],
    ['chocolate-cakes', 'Triple Fudge Brownie Layer Cake', 'triple-fudge-brownie-layer-cake', 'Dense fudge brownie layers with silky milk chocolate mousse.', 2150, null, '/images/gallery-chocolate-velvet.jpg', false, false],
    ['vanilla-cakes', 'Lemon Elderflower Velvet', 'lemon-elderflower-velvet', 'Zesty Amalfi lemon curd folded into fragrant vanilla sponge.', 1650, null, '/images/editorial-atelier.jpg', false, false],
    ['anniversary-cakes', 'Heart-Shaped Raspberry Rose Cake', 'heart-shaped-raspberry-rose-cake', 'Romantic heart-shaped buttercream cake with fresh raspberries.', 2200, 1990, '/images/gallery-floral-cake.jpg', true, false],
    ['red-velvet-cakes', 'Crimson Velvet Berry Drip', 'crimson-velvet-berry-drip', 'Classic red velvet crowned with white chocolate drip and berries.', 2050, null, '/images/gallery-chocolate-velvet.jpg', false, false],
    ['special-occasion-cakes', 'Pistachio Rosewater Delight', 'pistachio-rosewater-delight', 'Crushed Iranian pistachios and delicate rosewater cream.', 2350, null, '/images/og-banner.jpg', true, false],
  ] as const;

  for (const [catSlug, name, slug, short_description, base_price, discount_price, img, is_featured, is_best_seller] of cakes) {
    await ProductModel.create({
      category_id: catMap.get(catSlug) || null,
      name,
      slug,
      short_description,
      description: short_description,
      base_price,
      discount_price,
      images: [img],
      sizes: [
        { label: '1 Pound', price_delta: 0 },
        { label: '2 Pounds', price_delta: 1200 },
        { label: '3 Pounds', price_delta: 2400 },
      ],
      flavors: ['Signature Blend', 'Belgian Chocolate', 'Vanilla Bean'],
      is_available: true,
      is_featured,
      is_best_seller,
      is_published: true,
    });
  }
  }

  // 6. Initial Approved Reviews
  const existingReviews = await ReviewModel.countDocuments();
  if (existingReviews === 0) {
    await ReviewModel.insertMany([
      {
        customer_name: 'Nusrat Jahan',
        rating: 5,
        review_text: 'Ordered the Lavender Blossom Berry Cake to Dhanmondi—the buttercream was feather-light and looked even dreamier in person!',
        status: 'approved',
        is_featured: true,
      },
      {
        customer_name: 'Tahmid Rahman',
        rating: 5,
        review_text: 'Royal Belgian Truffle Noir arrived right on time in Gulshan. Rich, balanced sweetness, and gorgeous presentation.',
        status: 'approved',
        is_featured: true,
      },
      {
        customer_name: 'Farhana Kabir',
        rating: 5,
        review_text: 'Our anniversary cake matched our exact floral palette. Everyone asked where it was from!',
        status: 'approved',
        is_featured: true,
      },
    ]);
  }

  console.log('Seed completed successfully (16 cakes, 8 categories, 12 Dhaka areas).');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
