"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return;
        }

        const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCart(res.data.cart);
      } catch (error) {
        console.error("Error fetching cart");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [router]);

  const handleCheckout = async () => {
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const total = items.reduce((acc: number, item: any) => acc + (item.variant.price * item.quantity), 0);

      // 1. Create Payment Intent (Sandbox)
      const paymentRes = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/payments/create-intent`,
        { amount: total },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Payment Intent:", paymentRes.data);

      // Simulate Payment Success (In real app, Stripe popup opens here)
      // After payment success, we place the order
      
      // 2. Place Order
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert("Payment Successful & Order Placed!");
      router.push("/");
    } catch (error: any) {
      alert(error.response?.data?.error || "Checkout failed");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading cart...</div>;

  const items = cart?.items || [];
  const total = items.reduce((acc: number, item: any) => acc + (item.variant.price * item.quantity), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">My Cart</h1>
        <Link href="/" className="text-blue-600 hover:underline">Back to Store</Link>
      </nav>

      <main className="max-w-3xl mx-auto p-6 mt-6">
        {items.length === 0 ? (
          <div className="text-center bg-white p-10 rounded-lg shadow">
            <p className="text-gray-500 mb-4 text-lg">Your cart is empty.</p>
            <Link href="/" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">Go Shopping</Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Cart Items</h2>
            <div className="space-y-4">
              {items.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center border-b pb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">{item.variant.product.title}</h3>
                    <p className="text-gray-500 text-sm">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-green-600">${item.variant.price * item.quantity}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-6 flex justify-between items-center border-t pt-4">
              <h3 className="text-xl font-bold text-gray-800">Total:</h3>
              <span className="text-2xl font-bold text-green-600">${total.toFixed(2)}</span>
            </div>

            <button 
              onClick={handleCheckout} 
              disabled={processing}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-bold text-lg disabled:bg-gray-400"
            >
              {processing ? "Processing Payment..." : "Proceed to Checkout"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}