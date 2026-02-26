import { useEffect } from "react"
import { useParams, useNavigate } from "react-router"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import {
  fetchProductDetail,
  clearProductDetail,
} from "../../store/product-slice"
import { Button } from "../../components/ui/button"
import { Card } from "../../components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table"
import { ArrowLeft } from "lucide-react"
import Navigation from "../../components/navigation"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const ProductDetailPage = () => {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { productDetail, loading } = useAppSelector(state => state.products)

  useEffect(() => {
    if (productId) {
      dispatch(fetchProductDetail(productId))
    }
    return () => {
      dispatch(clearProductDetail())
    }
  }, [productId, dispatch])

  const handleBack = () => {
    navigate(-1)
  }

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-xl text-gray-600">
            Loading product details...
          </div>
        </div>
      </>
    )
  }

  if (!productDetail) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xl text-gray-600 mb-4">Product not found</div>
            <Button onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </div>
        </div>
      </>
    )
  }

  const { product, trend } = productDetail

  // Prepare chart data - group by date and calculate average
  type ChartDataPoint = Record<string, string | number> & {
    date: string
    fullDate: string
  }
  const chartData = trend.reduce((acc: ChartDataPoint[], observation) => {
    const existingDate = acc.find(item => item.date === observation.date)
    if (existingDate) {
      existingDate[observation.retailer] = observation.price
    } else {
      acc.push({
        date: new Date(observation.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        fullDate: observation.date,
        [observation.retailer]: observation.price,
      })
    }
    return acc
  }, [])

  // Get unique retailers for chart lines
  const retailers = Array.from(new Set(trend.map(t => t.retailer)))
  const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <Button onClick={handleBack} variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Products
            </Button>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl mb-8 text-gray-900">Product Details</h1>

          {/* Product Information Card */}
          <Card className="mb-8 overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl mb-4 text-gray-800">
                Product Information
              </h2>
              <div className="flex flex-col md:flex-row gap-6">
                {/* Image - 30% width */}
                <div className="md:w-[30%]">
                  <div className="aspect-square bg-gray-100 flex items-center justify-center rounded-lg overflow-hidden">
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
                </div>

                {/* Product Details - 70% width */}
                <div className="md:w-[70%]">
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium w-1/3">
                          Product Title
                        </TableCell>
                        <TableCell>{product.product_title}</TableCell>
                      </TableRow>
                      {product.ean && (
                        <TableRow>
                          <TableCell className="font-medium">EAN</TableCell>
                          <TableCell>{product.ean}</TableCell>
                        </TableRow>
                      )}
                      <TableRow>
                        <TableCell className="font-medium">Category</TableCell>
                        <TableCell>{product.category}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Brand</TableCell>
                        <TableCell>{product.brand}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">
                          Manufacturer
                        </TableCell>
                        <TableCell>{product.manufacturer}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </Card>

          {/* Price Trend Chart Card */}
          {trend && trend.length > 0 && (
            <Card className="overflow-hidden mb-8">
              <div className="p-6">
                <h2 className="text-2xl mb-6 text-gray-800">
                  Price Trend Analysis
                </h2>
                <div className="w-full h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis
                        label={{
                          value: "Price ($)",
                          angle: -90,
                          position: "insideLeft",
                        }}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value: number) => `$${value.toFixed(2)}`}
                        labelStyle={{ color: "#374151" }}
                      />
                      <Legend />
                      {retailers.map((retailer, index) => (
                        <Line
                          key={retailer}
                          type="monotone"
                          dataKey={retailer}
                          stroke={colors[index % colors.length]}
                          strokeWidth={2}
                          dot={{ r: 3 }}
                          activeDot={{ r: 5 }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>
          )}

          {/* Price Trend Table Card */}
          <Card className="overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl mb-4 text-gray-800">
                Price Trend History
              </h2>
              {trend && trend.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Retailer</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trend.map((observation, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            {new Date(observation.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{observation.retailer}</TableCell>
                          <TableCell className="text-right">
                            ${observation.price.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-600">
                  No price trend data available for this product.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
export default ProductDetailPage
