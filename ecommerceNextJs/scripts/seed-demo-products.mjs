#!/usr/bin/env node
import path from 'node:path';
import process from 'node:process';
import { existsSync } from 'node:fs';
import { config as loadEnv } from 'dotenv';

const localEnvPath = path.resolve(process.cwd(), '.env.local');
if (existsSync(localEnvPath)) {
	loadEnv({ path: localEnvPath });
}
loadEnv();

const BASE = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL;
const EMAIL = process.env.SEED_SELLER_EMAIL || process.env.SELLER_EMAIL;
const PASSWORD = process.env.SEED_SELLER_PASSWORD || process.env.SELLER_PASSWORD;

if (!BASE) {
	console.error('❌ Missing API_BASE_URL (or NEXT_PUBLIC_BASE_URL). Update your environment before running the seeder.');
	process.exit(1);
}

if (!EMAIL || !PASSWORD) {
	console.error('❌ Missing SEED_SELLER_EMAIL / SEED_SELLER_PASSWORD environment variables.');
	console.error('   Add them to your .env.local (or export them inline) before running this script.');
	process.exit(1);
}

const demoProducts = [
	{
		name: 'Aurora Noise Cancelling Headphones',
		price: 189.99,
		salePrice: 149.99,
		stock: 35,
		categoryName: 'Electronics',
		imageUrl: 'https://images.pexels.com/photos/3394659/pexels-photo-3394659.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Premium over-ear ANC headphones with 32-hour battery life and adaptive ambient mode.',
		attributes: {
			color: ['Matte Black', 'Space Silver'],
			size: ['One Size']
		}
	},
	{
		name: 'Hearthstone Pour Over Coffee Maker',
		price: 89.5,
		salePrice: 74.5,
		stock: 20,
		categoryName: 'Home & Kitchen',
		imageUrl: 'https://images.pexels.com/photos/374885/pexels-photo-374885.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Hand-blown glass pour over set with reusable stainless filter for rich everyday brewing.',
		attributes: {
			color: ['Glass Clear'],
			size: ['1.2L']
		}
	},
	{
		name: 'Nimbus Lightweight Running Shoes',
		price: 129.0,
		salePrice: 109.0,
		stock: 60,
		categoryName: 'Sportswear',
		imageUrl: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Responsive foam trainers with breathable mesh upper—ideal for daily runs and long workouts.',
		attributes: {
			color: ['Midnight Black', 'Arctic Blue'],
			size: ['8', '9', '10']
		}
	},
	{
		name: 'Luna Glow Desk Lamp',
		price: 64.99,
		salePrice: 54.99,
		stock: 42,
		categoryName: 'Home Decor',
		imageUrl: 'https://images.pexels.com/photos/112474/pexels-photo-112474.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Adjustable LED desk lamp with wireless charging base and warm-to-daylight dimming.',
		attributes: {
			color: ['Soft White', 'Matte Black'],
			size: ['Standard']
		}
	},
	{
		name: 'Cascade Smart Water Bottle',
		price: 58.0,
		categoryName: 'Accessories',
		imageUrl: 'https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Hydration tracking bottle with Bluetooth reminders and a 24-hour insulated stainless core.',
		attributes: {
			color: ['Sky Blue', 'Graphite'],
			size: ['24oz']
		}
	},
	{
		name: 'Summit Trekking Backpack 45L',
		price: 149.5,
		categoryName: 'Outdoors',
		imageUrl: 'https://images.pexels.com/photos/374777/pexels-photo-374777.jpeg?auto=compress&cs=tinysrgb&w=900',
		description: 'Weather-resistant backpack with modular pockets, hydration sleeve, and ergonomic support frame.',
		attributes: {
			color: ['Forest Green', 'Charcoal'],
			size: ['45L']
		}
	}
];

const normalise = (value) => (value ?? '').toString().trim().toLowerCase();

const toSlug = (value) =>
	value
		.toString()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchJson = async (url, init) => {
	const res = await fetch(url, init);
	const text = await res.text();
	let body = null;
	try {
		body = text ? JSON.parse(text) : null;
	} catch {
		body = null;
	}
	return { ok: res.ok, status: res.status, statusText: res.statusText, body, text };
};

const pickToken = (payload) => {
	if (!payload || typeof payload !== 'object') return null;
	const root = payload;
	const nested = root.data && typeof root.data === 'object' ? root.data : undefined;
	const candidates = [
		typeof root.access_token === 'string' ? root.access_token : undefined,
		typeof root.token === 'string' ? root.token : undefined,
		nested && typeof nested.access_token === 'string' ? nested.access_token : undefined,
		nested && typeof nested.token === 'string' ? nested.token : undefined
	].filter(Boolean);
	return candidates[0] ?? null;
};

const extractCategories = (payload) => {
	if (!payload) return [];
	if (Array.isArray(payload)) return payload;
	if (payload && typeof payload === 'object') {
		if (Array.isArray(payload.data)) return payload.data;
		if (payload.data && Array.isArray(payload.data.data)) return payload.data.data;
	}
	return [];
};

const fetchImageAsBlob = async (url, fallbackName) => {
	try {
		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Image download failed with status ${res.status}`);
		}
		const arrayBuffer = await res.arrayBuffer();
		const contentType = res.headers.get('content-type') || 'image/jpeg';
		const ext = contentType.includes('png')
			? 'png'
			: contentType.includes('webp')
				? 'webp'
				: contentType.includes('gif')
					? 'gif'
					: 'jpg';
		const filename = `${fallbackName}.${ext}`;
		const blob = new Blob([arrayBuffer], { type: contentType });
		return { blob, filename };
	} catch (error) {
		console.warn(`⚠️  Could not fetch image from ${url}:`, error.message ?? error);
		return null;
	}
};

const run = async () => {
	console.log(`🚀 Seeding ${demoProducts.length} demo products to ${BASE}`);

	const loginResult = await fetchJson(`${BASE}/auth/login`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json'
		},
		body: JSON.stringify({ email: EMAIL, password: PASSWORD })
	});

	if (!loginResult.ok) {
		console.error(`❌ Login failed (${loginResult.status} ${loginResult.statusText}): ${loginResult.text}`);
		process.exit(1);
	}

	const token = pickToken(loginResult.body);
	if (!token) {
		console.error('❌ Could not extract access token from login response.');
		process.exit(1);
	}

	const categoryResult = await fetchJson(`${BASE}/home/category`, {
		method: 'GET',
		headers: { Accept: 'application/json' }
	});

	 	// Try to get authenticated seller profile (some backends have /seller/profile)
	 	let defaultSellerId = null;
	 	try {
	 		const sellerProfileResult = await fetchJson(`${BASE}/seller/profile`, {
	 			method: 'GET',
	 			headers: {
	 				Accept: 'application/json',
	 				Authorization: `Bearer ${token}`
	 			}
	 		});
	 		const sellerProfile = sellerProfileResult.body && typeof sellerProfileResult.body === 'object' ? (sellerProfileResult.body.data ?? sellerProfileResult.body) : null;
	 		defaultSellerId = sellerProfile?.id ?? sellerProfile?.seller?.id ?? null;
	 	} catch (e) {
	 		// ignore and fall back
	 	}

	 	// Fallback: derive seller id from seller products list if profile endpoint not available
	 	if (!defaultSellerId) {
	 		try {
	 			const sellerProductsResult2 = await fetchJson(`${BASE}/seller/products?per_page=1`, {
	 				method: 'GET',
	 				headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }
	 			});
	 			const extractSellerProducts = (payload) => {
	 				if (!payload) return [];
	 				if (Array.isArray(payload)) return payload;
	 				if (payload && typeof payload === 'object') {
	 					if (Array.isArray(payload.data)) return payload.data;
	 					if (payload.data && Array.isArray(payload.data.data)) return payload.data.data;
	 				}
	 				return [];
	 			};
	 			const existing = extractSellerProducts(sellerProductsResult2.body);
	 			if (existing && existing.length > 0) {
	 				defaultSellerId = existing[0].seller_id ?? existing[0].seller?.id ?? null;
	 			}
	 		} catch (e) {
	 			// ignore
	 		}
	 	}

	const categories = extractCategories(categoryResult.body);
	if (!Array.isArray(categories) || categories.length === 0) {
		console.warn('⚠️  No categories returned from API; using category_id=1 as fallback.');
	}
	const fallbackCategoryId = Array.isArray(categories) && categories.length > 0 ? categories[0].id : 1;

	const sellerProductsResult = await fetchJson(`${BASE}/seller/products?per_page=200`, {
		method: 'GET',
		headers: {
			Accept: 'application/json',
			Authorization: `Bearer ${token}`
		}
	});

	const extractSellerProducts = (payload) => {
		if (!payload) return [];
		if (Array.isArray(payload)) return payload;
		if (payload && typeof payload === 'object') {
			if (Array.isArray(payload.data)) return payload.data;
			if (payload.data && Array.isArray(payload.data.data)) return payload.data.data;
		}
		return [];
	};

	const existingProducts = extractSellerProducts(sellerProductsResult.body);
	const existingBySlug = new Map(
		existingProducts.map((item) => [normalise(item.slug ?? toSlug(item.name ?? '')), item])
	);

	let created = 0;
	const timestamp = Date.now();

	for (const [index, product] of demoProducts.entries()) {
		const baseSlug = toSlug(product.name);
		const slugKey = normalise(baseSlug);
		const existing = existingBySlug.get(slugKey);
		const matchedCategory = Array.isArray(categories)
			? categories.find((cat) => {
					const name = normalise(cat.name);
					const slug = normalise(cat.slug);
					const target = normalise(product.categoryName);
					return target && (name === target || slug === target);
				})
			: null;

		const category_id = existing?.category_id ?? matchedCategory?.id ?? fallbackCategoryId;
		if (!category_id) {
			console.warn(`⚠️  Skipping ${product.name} – unable to resolve category id.`);
			continue;
		}

		const salePrice = product.salePrice && product.salePrice > 0 ? Number(product.salePrice).toFixed(2) : null;
		const badge = product.badge ?? existing?.badge ?? 'none';
		const deliveryFee = product.deliveryFee ?? existing?.delivery_fee ?? 0;
		const attributes = product.attributes ?? existing?.attributes ?? { color: ['Default'], size: ['One Size'] };
		const saleCount = existing?.sale_count ?? 0;
		const reviewCount = existing?.review_count ?? 0;
		const topToday = existing?.top_today_sold ?? 0;
		const topMonthly = existing?.top_monthly_sold ?? 0;
		const sellerId = existing?.seller_id ?? defaultSellerId;
		const isUpdate = Boolean(existing?.id);
		const slug = isUpdate && existing?.slug ? existing.slug : `${baseSlug}-${timestamp}-${index}`;

		const form = new FormData();
		form.append('name', product.name);
		form.append('price', Number(product.price).toFixed(2));
		form.append('category_id', String(category_id));
		form.append('stock', String(product.stock ?? 25));
		form.append('status', product.status ?? 'active');
		form.append('slug', slug);
		form.append('description', product.description ?? '');
		form.append('free_delivery', (product.freeDelivery ?? false) ? '1' : '0');
		form.append('in_stock', (product.inStock ?? true) ? '1' : '0');
		form.append('point', String(typeof product.point === 'number' ? product.point : 0));
		form.append('badge', badge);
		form.append('delivery_fee', Number(deliveryFee).toFixed(2));
		form.append('sale_count', String(saleCount));
		form.append('review_count', String(reviewCount));
		form.append('top_today_sold', String(topToday));
		form.append('top_monthly_sold', String(topMonthly));
		if (Array.isArray(attributes?.color)) {
			for (const color of attributes.color) {
				form.append('attributes[color][]', color);
			}
		}
		if (Array.isArray(attributes?.size)) {
			for (const size of attributes.size) {
				form.append('attributes[size][]', size);
			}
		}
		if (salePrice) {
			form.append('sale_price', salePrice);
		}
		if (sellerId) {
			form.append('seller_id', String(sellerId));
		}
		if (isUpdate) {
			form.append('_method', 'PUT');
		}

		if (product.imageUrl) {
			const imageResult = await fetchImageAsBlob(product.imageUrl, `${toSlug(product.name)}-${timestamp}`);
			if (imageResult) {
				form.append('image[]', imageResult.blob, imageResult.filename);
			} else {
				console.warn(`⚠️  Proceeding without image for ${product.name} (download failed).`);
			}
		}

		const endpoint = existing?.id ? `${BASE}/seller/products/${existing.id}` : `${BASE}/seller/products`;
		const res = await fetch(endpoint, {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				Authorization: `Bearer ${token}`
			},
			body: form
		});

		if (!res.ok) {
			const errorText = await res.text();
			console.error(`❌  Failed to create ${product.name}: ${res.status} ${res.statusText} -> ${errorText}`);
			continue;
		}

		const json = await res.json().catch(() => null);
		const createdId = json?.data?.id ?? json?.id ?? existing?.id ?? null;
		console.log(`✅  ${existing ? 'Updated' : 'Created'} ${product.name}${createdId ? ` (id ${createdId})` : ''}`);
		if (!existing && createdId) {
			existingBySlug.set(slugKey, {
				id: createdId,
				slug,
				category_id,
				seller_id: sellerId ?? defaultSellerId ?? 0,
				sale_count: saleCount,
				review_count: reviewCount,
				top_today_sold: topToday,
				top_monthly_sold: topMonthly,
				badge,
				attributes
			});
		}
		created += 1;
		await sleep(250);
	}

	console.log(`\nDone. Successfully created ${created}/${demoProducts.length} products.`);
};

run().catch((err) => {
	console.error('Unexpected seeding error', err);
	process.exit(1);
});
