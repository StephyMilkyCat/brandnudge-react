import { createBrowserRouter } from "react-router"
import LandingPage from "./pages/landing"
import ProductsPage from "./pages/products"
import ProductDetailPage from "./pages/product-detail"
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
    path: "*",
    Component: NotFoundPage,
  },
])
