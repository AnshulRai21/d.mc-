import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="bg-slate-900/90 backdrop-blur-md border-b border-purple-500/30 text-white">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                {/* logo */}
                <div>
                    <h1 className="text-2xl font-bold text-purple-500">
                        Gaming Store
                    </h1>
                </div>
                {/* Navigation Link */}
                <ul className="flex gap-5 font-medium">
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/">Home</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/store">Store</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/rewards">Rewords</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/wishlist">Wishlist</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/orders">Orders</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/cart">Cart</Link></li>
                    <li><Link className="hover:text-purple-500 transition duration-300" to="/profile">Profile</Link></li>
                </ul>
                {/* Right Side */}
                <div>
                    <div className="flex gap-4">
                        <Link to="/cart">🛒</Link>
                        <Link to="/profile">👤</Link>
                    </div>
                </div>
            </div>
            
        </nav>
    );
}

export default Navbar;