"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [activeProductForReview, setActiveProductForReview] = useState<string | null>(null);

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

  const handleAddReview = async (productId: string) => {
    if (!user) {
      alert("Please login to add a review");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/reviews`,
        { productId, rating: Number(rating), comment: reviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Review added successfully!");
      setReviewText("");
      setActiveProductForReview(null);
    } catch (error) {
      alert("Failed to add review");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">MarketSphere</h1>
        <div>
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-gray-700 font-medium">Hi, {user.email}</span>
              <Link href="/orders" className="bg-purple-600 text-white px-4 py-1 rounded hover:bg-purple-700">
                My Orders
              </Link>
              <Link href="/cart" className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700">
                My Cart
              </Link>
              {(user.role === "SELLER" || user.role === "ADMIN") && (
                <Link href="/seller" className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700">
                  Seller Dashboard
                </Link>
              )}
              {user.role === "ADMIN" && (
                <Link href="/admin" className="bg-yellow-500 text-white px-4 py-1 rounded hover:bg-yellow-600">
                  Admin Panel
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
              <div key={product.id} className="bg-white p-4 rounded-lg shadow-md border border-gray-100 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">{product.title}</h3>
                  <p className="text-gray-500 text-sm mb-4">{product.description}</p>
                </div>
                
                <div>
                  <div className="flex justify-between items-center mt-4 mb-4">
                    <span className="text-xl font-bold text-green-600">
                      ${product.variants[0]?.price || "N/A"}
                    </span>
                    <button 
                      onClick={() => handleAddToCart(product.variants[0]?.id)}
                      className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900 text-sm">
                      Add to Cart
                    </button>
                  </div>

                  <div className="border-t pt-4">
                    <button 
                      onClick={() => setActiveProductForReview(product.id)}
                      className="text-blue-600 text-sm hover:underline font-medium"
                    >
                      + Add a Review
                    </button>

                    {activeProductForReview === product.id && (
                      <div className="mt-3 bg-gray-50 p-3 rounded">
                        <select 
                          value={rating} 
                          onChange={(e) => setRating(Number(e.target.value))}
                          className="w-full mb-2 p-2 border rounded"
                        >
                          <option value={5}>5 Stars</option>
                          <option value={4}>4 Stars</option>
                          <option value={3}>3 Stars</option>
                          <option value={2}>2 Stars</option>
                          <option value={1}>1 Star</option>
                        </select>
                        <textarea 
                          placeholder="Write your review..."
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          className="w-full p-2 border rounded mb-2 text-sm"
                          rows={2}
                        />
                        <button 
                          onClick={() => handleAddReview(product.id)}
                          className="w-full bg-blue-600 text-white py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Submit Review
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}