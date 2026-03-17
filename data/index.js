export const CATEGORIES = ['All', 'Beverages', 'Snacks', 'Condiments', 'Personal Care', 'Canned Goods', 'Rice & Grains'];

export const PRODUCTS = [
  { id: '1', name: 'Coca-Cola 1.5L', sku: 'BEV-001', category: 'Beverages', stock: 48, low: 10, price: 72, cost: 58, status: 'In Stock', supplier: 'Coca-Cola PH', emoji: '🥤' },
  { id: '2', name: 'Piattos Cheese 85g', sku: 'SNK-002', category: 'Snacks', stock: 7, low: 15, price: 38, cost: 29, status: 'Low Stock', supplier: 'Universal Robina', emoji: '🧀' },
  { id: '3', name: 'Silver Swan Soy Sauce 1L', sku: 'CON-003', category: 'Condiments', stock: 0, low: 5, price: 65, cost: 50, status: 'Out of Stock', supplier: 'NutriAsia', emoji: '🫙' },
  { id: '4', name: 'Safeguard Soap 135g', sku: 'PC-004', category: 'Personal Care', stock: 22, low: 10, price: 52, cost: 40, status: 'In Stock', supplier: 'P&G Philippines', emoji: '🧼' },
  { id: '5', name: '555 Sardines 155g', sku: 'CAN-005', category: 'Canned Goods', stock: 60, low: 20, price: 28, cost: 20, status: 'In Stock', supplier: 'Century Pacific', emoji: '🐟' },
  { id: '6', name: 'NFA Rice 1kg', sku: 'GRN-006', category: 'Rice & Grains', stock: 12, low: 20, price: 45, cost: 38, status: 'Low Stock', supplier: 'NFA', emoji: '🍚' },
  { id: '7', name: 'Sky Flakes Crackers 250g', sku: 'SNK-007', category: 'Snacks', stock: 35, low: 10, price: 48, cost: 36, status: 'In Stock', supplier: 'M.Y. San', emoji: '🍪' },
  { id: '8', name: 'Nescafe 3-in-1 Twin Pack', sku: 'BEV-008', category: 'Beverages', stock: 5, low: 20, price: 15, cost: 10, status: 'Low Stock', supplier: 'Nestlé PH', emoji: '☕' },
  { id: '9', name: 'Lucky Me Pancit Canton', sku: 'SNK-009', category: 'Snacks', stock: 45, low: 20, price: 18, cost: 12, status: 'In Stock', supplier: 'Monde Nissin', emoji: '🍜' },
  { id: '10', name: 'Datu Puti Vinegar 1L', sku: 'CON-010', category: 'Condiments', stock: 14, low: 8, price: 42, cost: 32, status: 'In Stock', supplier: 'NutriAsia', emoji: '🍶' },
];

export const SALES = [
  { id: 'ORD-0091', item: 'Coca-Cola 1.5L', qty: 3, total: 216, date: 'Mar 13', time: '08:42 AM', payment: 'Cash' },
  { id: 'ORD-0090', item: 'Piattos Cheese', qty: 5, total: 190, date: 'Mar 13', time: '08:15 AM', payment: 'GCash' },
  { id: 'ORD-0089', item: '555 Sardines', qty: 10, total: 280, date: 'Mar 12', time: '05:30 PM', payment: 'Cash' },
  { id: 'ORD-0088', item: 'NFA Rice 1kg', qty: 2, total: 90, date: 'Mar 12', time: '03:12 PM', payment: 'Cash' },
  { id: 'ORD-0087', item: 'Safeguard Soap', qty: 4, total: 208, date: 'Mar 12', time: '11:00 AM', payment: 'Maya' },
  { id: 'ORD-0086', item: 'Lucky Me Pancit', qty: 8, total: 144, date: 'Mar 11', time: '06:20 PM', payment: 'GCash' },
  { id: 'ORD-0085', item: 'Nescafe 3-in-1', qty: 6, total: 90, date: 'Mar 11', time: '09:00 AM', payment: 'Cash' },
];

export const WEEKLY = [
  { day: 'Mon', sales: 1240, profit: 380 },
  { day: 'Tue', sales: 980, profit: 290 },
  { day: 'Wed', sales: 1680, profit: 520 },
  { day: 'Thu', sales: 1420, profit: 440 },
  { day: 'Fri', sales: 2100, profit: 650 },
  { day: 'Sat', sales: 2480, profit: 790 },
  { day: 'Sun', sales: 1890, profit: 580 },
];

export const SUPPLIERS = [
  { id: '1', name: 'Coca-Cola PH', contact: '0917-123-4567', products: 4, lastOrder: 'Mar 10', status: 'Active', initial: 'C' },
  { id: '2', name: 'Universal Robina', contact: '0918-234-5678', products: 7, lastOrder: 'Mar 8', status: 'Active', initial: 'U' },
  { id: '3', name: 'NutriAsia', contact: '0919-345-6789', products: 3, lastOrder: 'Feb 28', status: 'Inactive', initial: 'N' },
  { id: '4', name: 'Century Pacific', contact: '0920-456-7890', products: 5, lastOrder: 'Mar 11', status: 'Active', initial: 'C' },
  { id: '5', name: 'Monde Nissin', contact: '0921-567-8901', products: 6, lastOrder: 'Mar 9', status: 'Active', initial: 'M' },
];

export const STATS = [
  { label: 'Total Products', value: '148', change: '+12%', up: true, icon: '📦', color: 'amber' },
  { label: "Today's Sales", value: '₱3,240', change: '+8.5%', up: true, icon: '💰', color: 'emerald' },
  { label: 'Low Stock', value: '9', change: '+3', up: false, icon: '⚠️', color: 'rose' },
  { label: 'Monthly Rev.', value: '₱48,920', change: '+22%', up: true, icon: '📈', color: 'violet' },
];

export const TOP_PRODUCTS = [
  { name: '555 Sardines 155g', emoji: '🐟', units: 142, revenue: '₱3,976' },
  { name: 'Coca-Cola 1.5L', emoji: '🥤', units: 98, revenue: '₱7,056' },
  { name: 'Sky Flakes 250g', emoji: '🍪', units: 87, revenue: '₱4,176' },
  { name: 'Safeguard Soap', emoji: '🧼', units: 65, revenue: '₱3,380' },
  { name: 'Lucky Me Pancit', emoji: '🍜', units: 58, revenue: '₱1,044' },
];
