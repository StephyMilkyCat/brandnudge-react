# Marketing Analysis Platform

A responsive React + Redux TypeScript application for analyzing product pricing trends and market data.

## Features

- 🔍 Advanced product search with multiple filters
- 📊 Price trend tracking across retailers
- 🎯 Category, brand, and manufacturer filtering
- 📱 Fully responsive design
- 🚀 Built with React, Redux Toolkit, and TypeScript

## Tech Stack

- **Frontend Framework**: React 18.3.1
- **State Management**: Redux Toolkit
- **Routing**: React Router 7
- **Styling**: Tailwind CSS v4
- **Language**: TypeScript
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Package Manager**: pnpm

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- pnpm

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Copy the environment variables:

   ```bash
   cp .env.sample .env
   ```

4. Update `.env` with your API base URL (default: http://127.0.0.1:3000)

### Development

Run the development server:

```bash
pnpm build
```

### Code Quality

- **Lint**: Check for code issues

  ```bash
  pnpm lint
  ```

- **Lint Fix**: Automatically fix linting issues

  ```bash
  pnpm lint:fix
  ```

- **Format**: Format code with Prettier

  ```bash
  pnpm format
  ```

- **Format Check**: Check if code is properly formatted
  ```bash
  pnpm format:check
  ```

### Pre-commit hook (Husky)

A Husky pre-commit hook runs automatically on `git commit`. It:

1. Runs `pnpm lint:fix` to fix lint issues
2. Runs `pnpm format` to format code with Prettier
3. Stages any changes from the above (`git add -A`)

Hooks are installed when you run `pnpm install` (via the `prepare` script). To skip the hook for a single commit (e.g. WIP), use:

```bash
HUSKY=0 git commit -m "your message"
```

## Project Structure

```
/
├── config/               # Configuration files outside src
│   └── api-config.ts    # API configuration
├── src/
│   ├── app/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API service layer
│   │   ├── store/       # Redux store and slices
│   │   ├── App.tsx      # Main app component
│   │   └── routes.ts    # Route definitions
│   ├── styles/          # Global styles
│   └── vite-env.d.ts    # TypeScript declarations
├── .env                 # Environment variables
├── .env.sample          # Sample environment file
├── eslint.config.js     # ESLint configuration
├── .prettierrc.json     # Prettier configuration
├── tsconfig.json        # TypeScript configuration
└── package.json         # Project dependencies

```

## API Endpoints

The application expects the following API endpoints:

- `GET /entities/es/search?type={type}&limit={limit}&term={term}` - Search entities (categories, brands, manufacturers)
- `GET /products/es/search-by-attr?category={cat}&brand={brand}&manufacturer={mfr}&product_title={keyword}&sortBy=product_title&sortOrder={order}` - Search products
- `GET /price-observations/search-by-product-id?product_id={id}` - Get product price trends

## Pages

### Landing Page (`/`)

Marketing-focused landing page showcasing platform features and benefits.

### Products Page (`/products`)

- **Search Panel** (30% width): Filters for type, category, brand, manufacturer, keyword, and sort order
- **Products Display** (70% width): Grid layout showing up to 4 products per row (responsive)

### Product Detail Page (`/products/:productId`)

- Product information with image and details
- Historical price trend table

## File Naming Convention

All files follow kebab-case naming convention as specified in the requirements.

## Environment Variables

Create a `.env` file based on `.env.sample`:

```
VITE_API_BASE_URL=http://127.0.0.1:3000
```

## License

Private project
