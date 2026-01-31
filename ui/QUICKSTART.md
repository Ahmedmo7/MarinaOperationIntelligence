# Quick Start

## Get Running in 2 Minutes

```bash
# 1. Navigate to project
cd dockmaster-ui

# 2. Install dependencies (first time only)
npm install

# 3. Start dev server
npm run dev
```

The app opens at **http://localhost:5173** with demo data preloaded.

## What You'll See

1. **Dashboard** loads first with KPI cards showing:
   - 2 Open Work Orders
   - $6,665 Unbilled
   - 1 Billing Blocker
   - 1 Approved Estimate w/o WO

2. **Click "WO-2024-042"** from quick links to see:
   - Work order detail page
   - Alert banner: "2 High Priority Issues"
   - Right panel shows operational intelligence
   - Tabs: Overview | Operations | Billing

3. **Try the Billing tab**:
   - See charges table
   - Red highlights show missing data
   - Unbilled charges marked

4. **Click "Open in DockMaster"** button:
   - Logs action to activity (check browser console/network tab)

5. **Visit Daily Report** (left sidebar):
   - See manager's morning dashboard
   - Revenue at Risk
   - Billing Blockers
   - Completed Work Not Billed

## Demo Flow

### Scenario 1: Completed Work Not Billed
1. Go to **Work Orders** (sidebar)
2. Click **WO-2024-042**
3. See alert: "$1,275 unbilled charges"
4. Click **Billing** tab
5. See unbilled charges in table
6. Right panel shows: "Bill work order charges" recommendation

### Scenario 2: Billing Blocked
1. Go to **Work Orders**
2. Click **WO-2024-055**
3. See alert: "Billing blocked"
4. Click **Billing** tab
5. Red banner: "Cannot generate invoice"
6. Right panel lists missing fields:
   - Missing GL account
   - Missing end dates
7. Click "Show Evidence" to see detection data

### Scenario 3: Approved Estimate Without WO
1. Go to **Estimates** (sidebar)
2. See **EST-2024-001** with warning badge
3. Note: Status = APPROVED, Has WO? = NO
4. Click "Create WO" button (demo mock)

## Project Files

```
dockmaster-ui/
├── package.json          # Dependencies
├── vite.config.ts        # Build config
├── tailwind.config.js    # Styling
├── index.html            # Entry HTML
├── src/
│   ├── main.tsx          # App entry
│   ├── App.tsx           # Router
│   ├── types.ts          # TypeScript types
│   ├── components/       # UI components
│   ├── pages/            # Page components
│   ├── data/             # Synthetic data
│   ├── lib/              # Detector + utils
│   └── store/            # Global state
└── README.md             # Full documentation
```

## Build for Production

```bash
npm run build
# Creates optimized build in dist/

npm run preview
# Preview production build locally
```

## Troubleshooting

**Port 5173 already in use?**
```bash
# Vite will prompt to use a different port automatically
# Or kill the process using port 5173
```

**Dependencies not installing?**
```bash
# Try clearing cache
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors?**
- Make sure you're using Node 18+
- Run `npm run build` to see all type errors

## Next Steps

- Explore all 5 scenarios (work orders + estimates)
- Check Daily Report for manager view
- Click through work order details
- Try "Show Evidence" on issues
- Navigate between pages using sidebar

Enjoy the demo! 🚀
