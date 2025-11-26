// Aggregated product service entry point to satisfy legacy imports '@/services/products'
// Re-export functions from home.ts that already implement product fetching logic.
export { getProductList, getProductById, searchProducts } from './home';
