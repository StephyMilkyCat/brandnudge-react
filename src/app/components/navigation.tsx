import { Link } from "react-router"
import { Button } from "./ui/button"

const Navigation = () => (
  <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
    <div className="container mx-auto px-4 py-4">
      <div className="flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-2">
          <img
            src="https://brandnudge.com/wp-content/uploads/cropped-favicon-32x32.png"
            alt="Brand Nudge"
            className="w-8 h-8"
          />
          <span className="text-xl text-gray-900">Brand Nudge</span>
        </Link>
        <div className="flex gap-4">
          <Link to="/">
            <Button variant="ghost">Home</Button>
          </Link>
          <Link to="/products">
            <Button>Products</Button>
          </Link>
        </div>
      </div>
    </div>
  </nav>
)
export default Navigation
