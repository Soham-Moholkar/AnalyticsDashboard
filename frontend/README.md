# Frontend - NSE Stock Dashboard

Modern Next.js dashboard for analyzing Indian stocks with ML predictions.

## 🚀 Quick Start

### 1. Install Dependencies

```powershell
npm install
```

If you prefer yarn:
```powershell
yarn install
```

### 2. Create Environment File

Create a `.env.local` file (copy from `.env.local.example`):
```powershell
copy .env.local.example .env.local
```

Content:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Start Development Server

```powershell
npm run dev
```

The dashboard will be available at: **http://localhost:3000**

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js 14 App Router
│   │   ├── layout.tsx    # Root layout
│   │   ├── page.tsx      # Home page
│   │   └── globals.css   # Global styles
│   ├── components/       # React components
│   │   ├── StockSearch.tsx    # Stock search with autocomplete
│   │   ├── StockChart.tsx     # Price & volume charts
│   │   ├── PredictionCard.tsx # ML prediction display
│   │   └── Watchlist.tsx      # Watchlist management
│   └── lib/              # Utilities
│       ├── api.ts        # API client & types
│       └── utils.ts      # Helper functions
├── public/               # Static assets
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── tailwind.config.js    # Tailwind CSS config
└── next.config.js        # Next.js config
```

## 🎨 Features

### Stock Search
- Real-time search with autocomplete
- Popular stocks quick access
- Search by symbol or company name

### Interactive Charts
- Price history visualization
- Volume analysis
- Responsive design with Recharts

### ML Predictions
- Next-day trend predictions (UP/DOWN)
- Confidence scores
- Feature importance display
- One-click model training

### Watchlist
- Add/remove stocks
- Track current prices
- Quick navigation
- Persistent storage

## 🛠️ Tech Stack

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Recharts**: Data visualization
- **Axios**: HTTP client
- **Lucide React**: Beautiful icons

## 🎯 Components

### StockSearch
Smart search component with:
- Debounced search
- Popular stocks display
- Click-outside handling
- Keyboard navigation support

### StockChart
Dual chart component:
- Price movement (area chart)
- Trading volume (bar chart)
- Custom tooltips
- Responsive container

### PredictionCard
ML prediction display:
- Trend direction indicator
- Confidence percentage
- Top features list
- Manual model training

### Watchlist
Stock tracking panel:
- Real-time price updates
- Percentage change indicators
- Add/remove functionality
- Active stock highlighting

## 🎨 Styling

### Tailwind Configuration
- Custom color palette (primary blues)
- Responsive breakpoints
- Utility classes
- Dark mode support (configurable)

### Global Styles
- Gradient backgrounds
- Smooth transitions
- Professional shadows
- Clean typography

## 🔧 Development

### Run Development Server
```powershell
npm run dev
```

### Build for Production
```powershell
npm run build
```

### Start Production Server
```powershell
npm start
```

### Lint Code
```powershell
npm run lint
```

## 📱 Responsive Design

The dashboard is fully responsive:
- **Mobile**: Single column layout
- **Tablet**: Adapted grid
- **Desktop**: Full 3-column layout

## 🌐 Environment Variables

### Required
- `NEXT_PUBLIC_API_URL`: Backend API URL (default: http://localhost:8000)

### Optional
- Can add analytics IDs, feature flags, etc.

## 🔍 API Integration

All API calls are centralized in `src/lib/api.ts`:

```typescript
import { symbolsAPI, pricesAPI, watchlistAPI, mlAPI } from '@/lib/api';

// Search stocks
const results = await symbolsAPI.search('RELIANCE');

// Get price history
const prices = await pricesAPI.getHistory('TCS', 365);

// Get prediction
const prediction = await mlAPI.predict('HDFC');
```

## 🎨 Customization

### Change Theme Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      }
    }
  }
}
```

### Modify Charts
Edit `StockChart.tsx` to:
- Change chart types
- Adjust colors
- Add indicators
- Modify tooltips

### Add Features
Common additions:
- Dark mode toggle
- Export to CSV
- Advanced filters
- Real-time updates (WebSocket)

## 🧪 Testing

### Component Testing
```powershell
npm test
```

### Type Checking
```powershell
npx tsc --noEmit
```

## 🚀 Deployment

### Vercel (Recommended)
```powershell
npm install -g vercel
vercel
```

### Other Platforms
- Netlify
- AWS Amplify
- Google Cloud Run
- Self-hosted with Docker

## 🔒 Environment Setup

### Development
- Uses development API endpoint
- Hot module replacement
- Source maps enabled

### Production
- Optimized bundles
- Static generation where possible
- CDN-ready assets

## 🐛 Troubleshooting

### API Connection Issues
Check that:
1. Backend is running on port 8000
2. `.env.local` has correct `NEXT_PUBLIC_API_URL`
3. No CORS errors in browser console

### Build Errors
Clear Next.js cache:
```powershell
Remove-Item -Recurse -Force .next
npm run build
```

### TypeScript Errors
Ensure all dependencies are installed:
```powershell
npm install
```

### Styling Issues
Rebuild Tailwind:
```powershell
npm run dev
```

## 💡 Performance Tips

- Images: Use Next.js `<Image>` component
- Code splitting: Automatic with App Router
- API caching: Implement SWR or React Query
- Lazy loading: Use React.lazy() for heavy components

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts Documentation](https://recharts.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 Notes

- First load fetches data from backend
- Charts are client-side rendered
- Watchlist persists in database (not localStorage)
- ML predictions trigger auto-training if needed
