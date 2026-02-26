import { Link } from "react-router"
import { Button } from "../../components/ui/button"
import { Home } from "lucide-react"
import Navigation from "../../components/navigation"

const NotFoundPage = () => (
  <>
    <Navigation />
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-9xl text-gray-300 mb-4">404</h1>
        <h2 className="text-3xl text-gray-800 mb-4">Page Not Found</h2>
        <p className="text-gray-600 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/">
          <Button size="lg">
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  </>
)
export default NotFoundPage
