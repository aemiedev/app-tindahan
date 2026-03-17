# 🛍️ TindaHero — Sari-Sari Store Inventory App

A React Native (Expo) mobile app for Filipino sari-sari store owners to manage
their inventory, track sales, and monitor business performance — fully offline.

---

## 📁 Project Structure

```
TindaHero/
├── App.js                    ← Root app + navigation shell
├── app.json                  ← Expo config
├── package.json
│
├── theme/
│   └── index.js              ← Colors, fonts, spacing constants
│
├── data/
│   └── index.js              ← Sample data (products, sales, suppliers)
│
├── components/
│   └── ui.js                 ← Shared UI components (Card, Badge, MiniBar…)
│
└── screens/
    ├── DashboardScreen.js    ← Overview + stats + charts
    ├── InventoryScreen.js    ← Product list + Add Product modal
    ├── SalesScreen.js        ← Transactions + weekly chart
    ├── SuppliersScreen.js    ← Supplier cards + list view
    └── ReportsScreen.js      ← KPIs + top products + margins
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android)

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npx expo start

# 3. Scan QR code with Expo Go app on your phone
#    OR press 'a' for Android emulator, 'i' for iOS simulator
```

---

## 📱 Features

| Screen       | Features                                                       |
|-------------|----------------------------------------------------------------|
| Dashboard   | Revenue card, stat grid, weekly bar chart, category breakdown, recent transactions, stock alerts |
| Inventory   | Search, category filter, stock progress bars, Add Product modal |
| Sales       | Period summaries, weekly chart, payment method breakdown, filterable transactions |
| Suppliers   | Cards + list view, contact/order actions, active/inactive status |
| Reports     | KPI grid, monthly comparison, top products, profit margins, export buttons |

---

## 🎨 Design

- **Color palette**: Warm amber/orange (tindahan-inspired)
- **Typography**: System fonts (no extra dependencies)
- **Layout**: Mobile-first, portrait orientation
- **Offline**: All data is local — no internet required

---

## 🔧 Customizing Data

Edit `data/index.js` to update:
- `PRODUCTS` — your store's actual inventory
- `SALES` — transaction records
- `SUPPLIERS` — your supplier contacts
- `WEEKLY` — weekly sales figures

---

## 📦 Dependencies

| Package        | Purpose              |
|---------------|----------------------|
| expo ~52       | Build & run RN app   |
| react-native   | Core mobile framework|

No external UI library needed — everything is built with core React Native components and custom StyleSheet.

---

Built with ❤️ for Filipino sari-sari store owners.
