import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary } from 'cloudinary';
import {
  CategoryModel,
  CouponModel,
  CustomerModel,
  DeliveryAreaModel,
  NotificationModel,
  OrderModel,
  ProductModel,
  ReviewModel,
  UserModel,
  WebsiteSettingsModel,
} from '../models/index.ts';
import { requireAdmin, signAdminToken, type AuthedRequest } from '../middleware/auth.ts';
import { addSseClient } from '../lib/sse.ts';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Public Admin Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Username/Email and password are required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = await UserModel.findOne({
      $or: [
        { email: normalizedEmail },
        { full_name: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      ],
    });

    // Auto-bootstrap initial admin on first login if credentials match default admin (busra / busra) or .env
    if (!user) {
      const adminCount = await UserModel.countDocuments({ role: 'admin' });
      const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
      const envPassword = process.env.ADMIN_PASSWORD || '';
      const isDefaultBusra = normalizedEmail === 'busra' && password === 'busra';
      if (
        isDefaultBusra ||
        (adminCount === 0 && envEmail && envPassword && normalizedEmail === envEmail && password === envPassword)
      ) {
        const hash = await bcrypt.hash(password, 10);
        user = await UserModel.create({
          email: isDefaultBusra ? 'busra' : normalizedEmail,
          password_hash: hash,
          full_name: isDefaultBusra ? 'busra' : process.env.ADMIN_FULL_NAME || 'admin',
          role: 'admin',
        });
      }
    }

    if (!user || user.role !== 'admin') {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator credentials.' });
      return;
    }

    const token = signAdminToken({
      id: String(user._id),
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: String(user._id),
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// All routes below require valid Admin JWT
router.use(requireAdmin);

router.get('/me', async (req: AuthedRequest, res) => {
  const user = await UserModel.findById(req.admin?.id).select('-password_hash');
  if (!user) {
    res.status(404).json({ error: 'Admin user not found.' });
    return;
  }
  res.json(user.toJSON());
});

// Real-time SSE notifications stream
router.get('/notifications/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
  res.write('event: connected\ndata: {"ok":true}\n\n');
  addSseClient(res);
});

router.get('/notifications', async (_req, res) => {
  const list = await NotificationModel.find().sort({ created_at: -1 }).limit(40);
  res.json(list.map((n) => n.toJSON()));
});

router.post('/notifications/mark-read', async (req, res) => {
  const { ids } = req.body || {};
  if (Array.isArray(ids) && ids.length > 0) {
    await NotificationModel.updateMany({ _id: { $in: ids } }, { is_read: true });
  } else {
    await NotificationModel.updateMany({ is_read: false }, { is_read: true });
  }
  res.json({ ok: true });
});

// Image Upload (Cloudinary if configured, otherwise local public/uploads)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }

    const hasCloudinary =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET;

    if (!hasCloudinary) {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      fs.mkdirSync(uploadsDir, { recursive: true });
      const rawExt = path.extname(req.file.originalname || '').toLowerCase();
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(rawExt) ? rawExt : '.jpg';
      const filename = `cake-${Date.now()}-${randomUUID().slice(0, 8)}${safeExt}`;
      fs.writeFileSync(path.join(uploadsDir, filename), req.file.buffer);
      res.json({ url: `/uploads/${filename}` });
      return;
    }

    configureCloudinary();

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'crave-and-bake', resource_type: 'image' },
        (error, uploaded) => {
          if (error || !uploaded) return reject(error || new Error('Upload failed'));
          resolve(uploaded);
        }
      );
      stream.end(req.file!.buffer);
    });

    res.json({ url: result.secure_url });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Orders
router.get('/orders', async (_req, res) => {
  const orders = await OrderModel.find().sort({ created_at: -1 });
  res.json(orders.map((o) => o.toJSON()));
});

router.get('/orders/:id', async (req, res) => {
  const order = await OrderModel.findById(req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json(order.toJSON());
});

router.patch('/orders/:id', async (req, res) => {
  const order = await OrderModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  res.json(order.toJSON());
});

router.delete('/orders/:id', async (req, res) => {
  await OrderModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Products
router.get('/products', async (_req, res) => {
  const products = await ProductModel.find()
    .populate('category_id')
    .sort({ created_at: -1 });
  res.json(
    products.map((p) => {
      const json = p.toJSON() as Record<string, unknown>;
      if (json.category_id && typeof json.category_id === 'object') {
        json.category = json.category_id;
        json.category_id = (json.category as { id: string }).id;
      }
      return json;
    })
  );
});

router.post('/products', async (req, res) => {
  try {
    const created = await ProductModel.create(req.body);
    const populated = await created.populate('category_id');
    res.status(201).json(populated.toJSON());
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const updated = await ProductModel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category_id');
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(updated.toJSON());
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.delete('/products/:id', async (req, res) => {
  await ProductModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Categories
router.get('/categories', async (_req, res) => {
  const categories = await CategoryModel.find().sort({ sort_order: 1, name: 1 });
  res.json(categories.map((c) => c.toJSON()));
});

router.post('/categories', async (req, res) => {
  const created = await CategoryModel.create(req.body);
  res.status(201).json(created.toJSON());
});

router.put('/categories/:id', async (req, res) => {
  const updated = await CategoryModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated?.toJSON());
});

router.delete('/categories/:id', async (req, res) => {
  await CategoryModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Customers
router.get('/customers', async (_req, res) => {
  const customers = await CustomerModel.find().sort({ last_order_at: -1 });
  res.json(customers.map((c) => c.toJSON()));
});

router.get('/customers/:id/orders', async (req, res) => {
  const orders = await OrderModel.find({ customer_id: req.params.id }).sort({
    created_at: -1,
  });
  res.json(orders.map((o) => o.toJSON()));
});

// Reviews
router.get('/reviews', async (_req, res) => {
  const reviews = await ReviewModel.find().sort({ created_at: -1 });
  res.json(reviews.map((r) => r.toJSON()));
});

router.patch('/reviews/:id', async (req, res) => {
  const updated = await ReviewModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated?.toJSON());
});

router.delete('/reviews/:id', async (req, res) => {
  await ReviewModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Coupons
router.get('/coupons', async (_req, res) => {
  const coupons = await CouponModel.find().sort({ created_at: -1 });
  res.json(coupons.map((c) => c.toJSON()));
});

router.post('/coupons', async (req, res) => {
  const created = await CouponModel.create(req.body);
  res.status(201).json(created.toJSON());
});

router.put('/coupons/:id', async (req, res) => {
  const updated = await CouponModel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(updated?.toJSON());
});

router.delete('/coupons/:id', async (req, res) => {
  await CouponModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Settings & Delivery Areas
router.put('/settings', async (req, res) => {
  const updated = await WebsiteSettingsModel.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { upsert: true, new: true }
  );
  res.json(updated.toJSON());
});

router.get('/delivery-areas', async (_req, res) => {
  const areas = await DeliveryAreaModel.find().sort({ sort_order: 1, name: 1 });
  res.json(areas.map((a) => a.toJSON()));
});

router.post('/delivery-areas', async (req, res) => {
  const created = await DeliveryAreaModel.create({ ...req.body, city: 'Dhaka' });
  res.status(201).json(created.toJSON());
});

router.delete('/delivery-areas/:id', async (req, res) => {
  await DeliveryAreaModel.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
