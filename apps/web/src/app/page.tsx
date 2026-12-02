"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/products`);
        setProducts(res.data.products);
      } catch (error) {
        console.error("Error fetching products");
      }
    };
    fetchProducts();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  const handleAddToCart = async (variantId: string) => {
    if (!user) {
      alert("Please login first to add items to cart!");
      router.push("/login");
      return;
    }
    
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/cart`,
        { variantId, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Item added to cart successfully!");
    } catch (error) {
      alert("Failed to add to cart");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">MarketSphere</h1>
        <div>
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-gray-700 font-medium">Hi, {user.email}</span>
              <Link href="/cart" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700">
                My Cart
              </Link>
              {(user.role === "SELLER" || user.role === "ADMIN") && (
                <Link href="/seller" className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700">
                  Seller Dashboard
                </Link>
              )}
              <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-1 rounded hover:bg-red-600">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link href="/login" className="text-blue-600 hover:underline py-1">Login</Link>
              <Link href="/register" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700">Register</Link>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">Featured Products</h2>
        
        {products.length === 0 ? (
          <p className="text-gray-500">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800">{product.title}</h3>
                <p className="text-gray-500 text-sm mb-4">{product.description}</p>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-xl font-bold text-green-600">
                    ${product.variants[0]?.price || "N/A"}
                  </span>
                  {/* Add to cart button calls the function with Variant ID */}
                  <button 
                    onClick={() => handleAddToCart(product.variants[0]?.id)}
                    className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 text-sm">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}