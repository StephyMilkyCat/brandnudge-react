import { Link } from "react-router"
import { BarChart3, Search, TrendingUp } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Card } from "../../components/ui/card"
import Navigation from "../../components/navigation"

const LandingPage = () => (
  <>
    <Navigation />
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl mb-6 text-gray-900">
            Market Intelligence Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Unlock powerful insights into product pricing trends and market
            analysis. Make data-driven decisions with confidence.
          </p>
          <Link to="/products">
            <Button size="lg" className="text-lg px-8 py-6">
              Explore Products
              <Search className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <Link to="/products">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <Search className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl mb-3 text-gray-900">Advanced Search</h3>
              <p className="text-gray-600">
                Filter products by category, brand, manufacturer, and keywords
                to find exactly what you need.
              </p>
            </Card>
          </Link>

          <Link to="/products">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow">
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h3 className="text-xl mb-3 text-gray-900">Price Trends</h3>
              <p className="text-gray-600">
                Track historical pricing data across multiple retailers to
                identify patterns and opportunities.
              </p>
            </Card>
          </Link>

          <Link to="/insights">
            <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer h-full">
              <div className="flex justify-center mb-4">
                <div className="bg-purple-100 p-4 rounded-full">
                  <BarChart3 className="h-8 w-8 text-purple-600" />
                </div>
              </div>
              <h3 className="text-xl mb-3 text-gray-900">Market Analytics</h3>
              <p className="text-gray-600">
                Gain comprehensive insights into market dynamics and competitive
                pricing strategies.
              </p>
            </Card>
          </Link>
        </div>

        {/* Stats Section - placeholder for future metrics */}
        <div className="mt-20 bg-blue-600 rounded-lg p-10 text-white">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl mb-2">—</div>
              <div className="text-blue-100">Products Tracked</div>
            </div>
            <div>
              <div className="text-4xl mb-2">—</div>
              <div className="text-blue-100">Brands Analyzed</div>
            </div>
            <div>
              <div className="text-4xl mb-2">—</div>
              <div className="text-blue-100">Price Updates</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </>
)
export default LandingPage
