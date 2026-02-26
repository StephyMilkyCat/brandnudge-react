import { useEffect, useState, useRef } from "react"
import { useNavigate, useSearchParams } from "react-router"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import {
  fetchCategories,
  fetchBrands,
  fetchManufacturers,
  searchProducts,
  updateSearchParams,
} from "../../store/product-slice"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select"
import { Card } from "../../components/ui/card"
import { Search, ArrowLeft } from "lucide-react"
import { Link } from "react-router"
import Navigation from "../../components/navigation"
import { PaginationBar } from "../../components/ui/pagination"

const ITEMS_PER_PAGE = 48

const SEARCH_PARAM_KEYS = [
  "category",
  "brand",
  "manufacturer",
  "keyword",
  "sortOrder",
  "page",
] as const

const DEFAULT_SEARCH_PARAMS = {
  superCategory: "all",
  category: "all",
  brand: "all",
  manufacturer: "all",
  keyword: "",
  sortOrder: "asc",
} as const

/** "All" option values that are omitted from URL (treated as null). */
const NULLABLE_VALUES = ["all", ""] as const

const isNullValue = (value: string): boolean =>
  (NULLABLE_VALUES as readonly string[]).includes(value)

type SearchParamsState = {
  superCategory: string
  category: string
  brand: string
  manufacturer: string
  keyword: string
  sortOrder: string
}

const buildSearchParams = (
  params: SearchParamsState,
  page: number
): URLSearchParams => {
  const sp = new URLSearchParams()
  if (!isNullValue(params.category)) sp.set("category", params.category)
  if (!isNullValue(params.brand)) sp.set("brand", params.brand)
  if (!isNullValue(params.manufacturer))
    sp.set("manufacturer", params.manufacturer)
  if (!isNullValue(params.keyword)) sp.set("keyword", params.keyword)
  if (!isNullValue(params.sortOrder)) sp.set("sortOrder", params.sortOrder)
  sp.set("page", String(page))
  return sp
}

const parseSearchParams = (
  urlSearchParams: URLSearchParams
): { params: SearchParamsState; page: number } | null => {
  const hasAny = SEARCH_PARAM_KEYS.some(key =>
    urlSearchParams.has(key === "page" ? "page" : key)
  )
  if (!hasAny) return null
  const page = Math.max(
    1,
    parseInt(urlSearchParams.get("page") ?? "1", 10) || 1
  )
  const raw = (key: string) => urlSearchParams.get(key) ?? undefined
  const norm = (v: string | undefined, def: string) => {
    if (v === undefined || v === "Any") return def
    return v
  }
  return {
    params: {
      superCategory: DEFAULT_SEARCH_PARAMS.superCategory,
      category: norm(raw("category"), DEFAULT_SEARCH_PARAMS.category),
      brand: norm(raw("brand"), DEFAULT_SEARCH_PARAMS.brand),
      manufacturer: norm(
        raw("manufacturer"),
        DEFAULT_SEARCH_PARAMS.manufacturer
      ),
      keyword: raw("keyword") ?? DEFAULT_SEARCH_PARAMS.keyword,
      sortOrder: raw("sortOrder") ?? DEFAULT_SEARCH_PARAMS.sortOrder,
    },
    page,
  }
}

const ProductsPage = () => {
  const navigate = useNavigate()
  const [urlSearchParams, setUrlSearchParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const {
    categories,
    brands,
    manufacturers,
    products,
    productsTotal,
    productsMeta,
    loading,
    searchParams,
  } = useAppSelector(state => state.products)

  const initialUrlRef = useRef<URLSearchParams | null>(null)
  if (initialUrlRef.current === null) {
    initialUrlRef.current = urlSearchParams
  }

  const [localParams, setLocalParams] = useState(searchParams)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    dispatch(fetchBrands())
    dispatch(fetchManufacturers())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchCategories({ superCategory: localParams.superCategory }))
  }, [localParams.superCategory, dispatch])

  // On mount: run search from URL params, or defaults when URL has no params
  useEffect(() => {
    const parsed = parseSearchParams(initialUrlRef.current!)
    const params: SearchParamsState = parsed?.params ?? {
      ...DEFAULT_SEARCH_PARAMS,
    }
    const page = parsed?.page ?? 1
    if (parsed) {
      setLocalParams(parsed.params)
      setCurrentPage(parsed.page)
    }
    dispatch(updateSearchParams(params))
    dispatch(
      searchProducts({
        category: params.category,
        brand: params.brand,
        manufacturer: params.manufacturer,
        product_title: params.keyword,
        sortOrder: params.sortOrder,
        page,
        limit: ITEMS_PER_PAGE,
      })
    )
  }, [dispatch])

  const runSearch = (page: number) => {
    dispatch(updateSearchParams(localParams))
    dispatch(
      searchProducts({
        category: localParams.category,
        brand: localParams.brand,
        manufacturer: localParams.manufacturer,
        product_title: localParams.keyword,
        sortOrder: localParams.sortOrder,
        page,
        limit: ITEMS_PER_PAGE,
      })
    )
  }

  const handleSearch = () => {
    setCurrentPage(1)
    runSearch(1)
    setUrlSearchParams(buildSearchParams(localParams, 1))
  }

  const handleProductClick = (productId: string) => {
    navigate(`/products/${productId}`)
  }

  const totalPages =
    productsMeta?.totalPages ?? (Math.ceil(productsTotal / ITEMS_PER_PAGE) || 1)
  const displayPage = productsMeta?.page ?? currentPage

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    runSearch(page)
    setUrlSearchParams(buildSearchParams(localParams, page))
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl mb-8 text-gray-900">Product Search</h1>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search Panel - 30% width on large screens */}
            <Card className="lg:w-[30%] p-6 h-fit">
              <h2 className="text-2xl mb-8 text-gray-800">Search Filters</h2>

              <form
                className="space-y-6"
                onSubmit={e => {
                  e.preventDefault()
                  handleSearch()
                }}
              >
                {/* Super Category */}
                <div className="space-y-2">
                  <Label htmlFor="super_category">Type</Label>
                  <Select
                    value={localParams.superCategory}
                    onValueChange={(value: string) =>
                      setLocalParams({
                        ...localParams,
                        superCategory: value,
                        category: "all",
                      })
                    }
                  >
                    <SelectTrigger id="super_category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="Coffee">Coffee</SelectItem>
                      <SelectItem value="Tea">Tea</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={localParams.category}
                    onValueChange={(value: string) =>
                      setLocalParams({ ...localParams, category: value })
                    }
                  >
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Brand */}
                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Select
                    value={localParams.brand}
                    onValueChange={(value: string) =>
                      setLocalParams({ ...localParams, brand: value })
                    }
                  >
                    <SelectTrigger id="brand">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {brands.map(brand => (
                        <SelectItem key={brand.id} value={brand.name}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Manufacturer */}
                <div className="space-y-2">
                  <Label htmlFor="manufacturer">Manufacturer</Label>
                  <Select
                    value={localParams.manufacturer}
                    onValueChange={(value: string) =>
                      setLocalParams({ ...localParams, manufacturer: value })
                    }
                  >
                    <SelectTrigger id="manufacturer">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {manufacturers.map(mfr => (
                        <SelectItem key={mfr.id} value={mfr.name}>
                          {mfr.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Keyword */}
                <div className="space-y-2">
                  <Label htmlFor="keyword">Keyword</Label>
                  <Input
                    id="keyword"
                    type="text"
                    placeholder="Search products..."
                    value={localParams.keyword}
                    onChange={e =>
                      setLocalParams({
                        ...localParams,
                        keyword: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Sort Order */}
                <div className="space-y-2">
                  <Label htmlFor="sortOrder">Sort Order</Label>
                  <Select
                    value={localParams.sortOrder}
                    onValueChange={(value: string) =>
                      setLocalParams({ ...localParams, sortOrder: value })
                    }
                  >
                    <SelectTrigger id="sortOrder">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asc">Ascending</SelectItem>
                      <SelectItem value="desc">Descending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Submit Button */}
                <Button type="submit" className="w-full mt-2" size="lg">
                  <Search className="mr-2 h-4 w-4" />
                  Search Products
                </Button>
              </form>
            </Card>

            {/* Products Display Area - 70% width on large screens */}
            <div className="lg:w-[70%]">
              {loading && (
                <div className="text-center py-12">
                  <div className="text-xl text-gray-600">
                    Loading products...
                  </div>
                </div>
              )}

              {!loading && products.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-xl text-gray-600">
                    No products found. Try adjusting your search filters.
                  </div>
                </div>
              )}

              {!loading && products.length > 0 && (
                <>
                  <div className="mb-4 text-gray-600">
                    Found {productsTotal} product
                    {productsTotal !== 1 ? "s" : ""}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                    {products.map(product => (
                      <Card
                        key={product.id || product.product_id}
                        className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
                        onClick={() =>
                          handleProductClick(product.product_id || product.id)
                        }
                      >
                        <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.product_title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="text-gray-400">No Image</div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="text-base mb-2 line-clamp-2 min-h-[3rem]">
                            {product.product_title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-1">
                            <span className="font-medium">Brand:</span>{" "}
                            {product.brand}
                          </p>
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">Manufacturer:</span>{" "}
                            {product.manufacturer}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <PaginationBar
                    totalPages={totalPages}
                    currentPage={displayPage}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
export default ProductsPage
