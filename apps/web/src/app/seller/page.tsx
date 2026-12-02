"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SellerDashboard() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== "SELLER" && parsedUser.role !== "ADMIN") {
        router.push("/login"); // Agar seller nahi hai toh login par bhej do
      } else {
        setUser(parsedUser);
      }
    } else {
      router.push("/login");
    }
  }, [router]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/products`,
        { title, description, price: parseFloat(price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage("Product added successfully!");
      setTitle("");
      setDescription("");
      setPrice("");
    } catch (err: any) {
      setMessage(err.response?.data?.error || "Failed to add product");
    }
  };

  if (!user) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">Seller Dashboard</h1>
        <Link href="/" className="text-blue-600 hover:underline">Back to Store</Link>
      </nav>

      <main className="max-w-2xl mx-auto p-6 mt-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Add New Product</h2>
        
        {message && <p className="mb-4 text-center text-green-600 font-medium">{message}</p>}

        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Product Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md" rows={3}></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Price ($)</label>
            <input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
          </div>

          <button type="submit" className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition">
            Add Product
          </button>
        </form>
      </main>
    </div>
  );
}