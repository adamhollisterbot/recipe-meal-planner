# Recipe Meal Planner

A comprehensive meal planning app built with React Native and Expo, featuring recipe discovery, weekly meal planning, automatic shopping list generation, and pantry inventory tracking.

## 🌟 Features

### Core Features
1. **Recipe Discovery** - Search recipes by name or ingredients using the Spoonacular API
2. **Favorites Management** - Save recipes with ratings and personal notes
3. **Weekly Meal Planning** - Plan breakfast, lunch, and dinner for the entire week
4. **Smart Shopping Lists** - Auto-generate shopping lists from meal plans
5. **Inventory Tracking** - Keep track of pantry items to avoid duplicate purchases
6. **Offline Support** - Access saved recipes and meal plans without internet

### Technical Highlights
- **Complexity Level**: L3 (Multi-screen, multiple APIs)
- **Tech Stack**: React Native, Expo, TypeScript
- **State Management**: Context API with hooks
- **Data Persistence**: AsyncStorage for offline-first functionality
- **API Integration**: Spoonacular API with rate limiting and caching
- **Navigation**: React Navigation (Tab + Stack navigators)

## 📋 Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Spoonacular API key (free tier: 150 requests/day)

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd recipe-meal-planner
npm install
```

### 2. Configure API Key

Open `src/constants/api.ts` and replace `YOUR_API_KEY_HERE` with your Spoonacular API key:

```typescript
export const SPOONACULAR_API_KEY = 'your_actual_api_key_here';
```

**Get a free API key:**
1. Visit https://spoonacular.com/food-api
2. Sign up for a free account
3. Get your API key from the dashboard
4. Free tier includes 150 requests per day

### 3. Run the App

```bash
# Start the development server
npm start

# Run on web browser (recommended for testing)
npm run web

# Run on iOS simulator (macOS only)
npm run ios

# Run on Android emulator
npm run android
```

## 📱 App Structure

### Screens

1. **Home Screen** (`/`)
   - Recipe search by name
   - Search filters (cuisine, diet, cook time)
   - Browse and discover recipes
   
2. **Recipe Detail Screen**
   - View full recipe information
   - See ingredients and instructions
   - Save to favorites
   - Add to meal plan
   
3. **Favorites Screen** (`/favorites`)
   - View all saved recipes
   - Rate and add notes
   - Quick access to saved meals
   
4. **Meal Planner Screen** (`/planner`)
   - Weekly calendar view
   - Add/remove meals for each day
   - Navigate between weeks
   - Generate shopping list from plan
   
5. **Shopping List Screen** (`/shopping`)
   - Auto-generated from meal plan
   - Organized by category (produce, dairy, meat, etc.)
   - Check off items as you shop
   - Add manual items
   
6. **Inventory Screen** (`/inventory`)
   - Track pantry items
   - Add/remove inventory
   - Used to optimize shopping lists

### Architecture

```
src/
├── api/                    # API client and caching
│   ├── spoonacular.ts     # Spoonacular API wrapper
│   ├── cache.ts           # Response caching layer
│   └── types.ts           # API error types
├── components/            # Reusable UI components
│   ├── common/           # Generic components (Button, Card, etc.)
│   ├── recipe/           # Recipe-specific components
│   ├── planner/          # Meal planning components
│   ├── shopping/         # Shopping list components
│   └── inventory/        # Inventory components
├── contexts/             # React Context providers
│   ├── NetworkContext.tsx       # Online/offline detection
│   ├── RecipeContext.tsx        # Recipe & favorites state
│   ├── PlannerContext.tsx       # Meal planning state
│   ├── ShoppingContext.tsx      # Shopping list state
│   └── InventoryContext.tsx     # Inventory state
├── hooks/                # Custom React hooks
│   └── useRecipeSearch.ts
├── navigation/           # Navigation setup
│   ├── AppNavigator.tsx  # Root navigator
│   └── TabNavigator.tsx  # Bottom tab navigation
├── screens/              # Screen components
│   ├── HomeScreen.tsx
│   ├── RecipeDetailScreen.tsx
│   ├── FavoritesScreen.tsx
│   ├── MealPlannerScreen.tsx
│   ├── ShoppingListScreen.tsx
│   └── InventoryScreen.tsx
├── services/             # Business logic services
│   ├── storage.ts               # AsyncStorage wrapper
│   └── shoppingGenerator.ts     # Shopping list algorithm
├── types/                # TypeScript type definitions
│   ├── recipe.ts
│   ├── mealPlan.ts
│   ├── shopping.ts
│   └── inventory.ts
├── utils/                # Utility functions
│   ├── dateUtils.ts             # Date manipulation
│   ├── unitConverter.ts         # Ingredient unit conversion
│   └── ingredientMerger.ts      # Ingredient normalization
└── constants/            # App constants
    ├── colors.ts
    ├── layout.ts
    ├── api.ts
    └── categories.ts
```

## 🎯 Usage Guide

### Finding Recipes

1. Open the **Search** tab
2. Enter recipe name (e.g., "pasta", "chicken curry")
3. Browse results and tap to view details
4. Save favorites by tapping the star icon

### Planning Meals

1. Navigate to the **Plan** tab
2. View the current week's meal plan
3. Tap on any meal slot to add a recipe
4. Navigate between weeks using arrow buttons
5. Long-press a meal to remove it

### Generating Shopping Lists

1. Add recipes to your meal plan
2. Go to the **Shopping** tab
3. Tap **"Generate List"**
4. The app will:
   - Collect all ingredients from planned meals
   - Merge duplicate ingredients
   - Subtract items you already have in inventory
   - Organize by store category (produce, dairy, etc.)
5. Check off items as you shop

### Managing Inventory

1. Go to the **Pantry** tab
2. Tap **"+ Add Item"**
3. Enter item name, quantity, and unit
4. Items in inventory are automatically subtracted from shopping lists

## 🔧 Configuration

### API Rate Limiting

The free Spoonacular API tier includes:
- 150 requests per day
- 10 requests per minute

The app implements:
- Automatic request throttling
- Response caching (reduces API calls)
- Offline access to cached data

### Customization

**Change Theme Colors:**
Edit `src/constants/colors.ts`

**Adjust Layout Spacing:**
Edit `src/constants/layout.ts`

**Modify Shopping Categories:**
Edit `src/constants/categories.ts`

## 🧪 Testing

```bash
# Run unit tests (if configured)
npm test

# Test on web browser (easiest for development)
npm run web
```

### Manual Testing Checklist

- [ ] Search for recipes
- [ ] View recipe details
- [ ] Save/unsave favorites
- [ ] Add meals to planner
- [ ] Remove meals from planner
- [ ] Generate shopping list
- [ ] Check off shopping items
- [ ] Add inventory items
- [ ] Test offline mode (airplane mode)

## 📦 Build for Production

### Build for Web
```bash
npm run build:web
```

### Build for iOS
```bash
expo build:ios
```

### Build for Android
```bash
expo build:android
```

## 🐛 Troubleshooting

### Issue: API requests failing
**Solution:** Check your API key in `src/constants/api.ts` and ensure it's valid

### Issue: "API quota exceeded" error
**Solution:** You've reached the daily limit (150 requests). Wait until tomorrow or upgrade your Spoonacular plan

### Issue: Recipes not loading
**Solution:** Check internet connection and API key configuration

### Issue: App not starting
**Solution:** 
1. Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
2. Clear Expo cache: `expo start -c`

## 🚀 Future Enhancements

Potential features to add:
- [ ] Recipe scaling (adjust servings)
- [ ] Meal plan sharing with family
- [ ] Barcode scanner for inventory
- [ ] Recipe import from URLs
- [ ] Nutritional tracking
- [ ] Recipe substitutions
- [ ] Voice-guided cooking mode
- [ ] Social features (share recipes)

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the Spoonacular API documentation
3. Check React Native and Expo documentation

## 🙏 Acknowledgments

- **Spoonacular API** - Recipe data and search
- **Expo** - React Native development platform
- **React Navigation** - Navigation library
- **AsyncStorage** - Local data persistence

---

**Built with ❤️ using React Native + Expo**

Happy cooking! 👨‍🍳👩‍🍳
