import { createBrowserRouter } from "react-router"
import LandingPage from "./pages/landing"
import ProductsPage from "./pages/products"
import ProductDetailPage from "./pages/product-detail"
import InsightsPage from "./pages/insights"
import InsightDetailPage from "./pages/insight-detail"
import NotFoundPage from "./pages/not-found"

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/products",
    Component: ProductsPage,
  },
  {
    path: "/products/:productId",
    Component: ProductDetailPage,
  },
  {
    path: "/insights",
    Component: InsightsPage,
  },
  {
    path: "/insights/:id",
    Component: InsightDetailPage,
  },
  {
    path: "*",
    Component: NotFoundPage,
  },
])
