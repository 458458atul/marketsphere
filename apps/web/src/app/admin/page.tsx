"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [returns, setReturns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchReturns = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        
        if (!token || user.role !== "ADMIN") {
          router.push("/login");
          return;
        }

        // Note: We need a GET /api/returns route for Admin. 
        // For now, we will just mock the fetch if backend route is not ready.
        // In a real scenario, this would fetch from backend.
        setReturns([
          { id: "RET-001", orderId: "ORD-123", reason: "Defective product", status: "REQUESTED", customer: "abc@gmail.com" }
        ]);
      } catch (error) {
        console.error("Error fetching returns");
      } finally {
        setLoading(false);
      }
    };
    fetchReturns();
  }, [router]);

  const handleApprove = async (returnId: string) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/api/returns/${returnId}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Return Approved & Refund Initiated!");
      // UI update
      setReturns(returns.map(r => r.id === returnId ? { ...r, status: "APPROVED" } : r));
    } catch (error) {
      alert("Failed to approve return");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Admin Data...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 shadow-sm p-4 flex justify-between items-center text-white">
        <h1 className="text-2xl font-bold text-red-500">Admin Dashboard</h1>
        <Link href="/" className="hover:underline">Back to Store</Link>
      </nav>

      <main className="max-w-5xl mx-auto p-6 mt-6">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Return Requests</h2>
        
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-4 border-b">Return ID</th>
                <th className="p-4 border-b">Order ID</th>
                <th className="p-4 border-b">Reason</th>
                <th className="p-4 border-b">Status</th>
                <th className="p-4 border-b">Action</th>
              </tr>
            </thead>
            <tbody>
              {returns.map((ret) => (
                <tr key={ret.id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-mono text-sm">{ret.id.slice(0,8)}</td>
                  <td className="p-4 font-mono text-sm">{ret.orderId.slice(0,8)}</td>
                  <td className="p-4 text-gray-600">{ret.reason}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${ret.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {ret.status}
                    </span>
                  </td>
                  <td className="p-4">
                    {ret.status === 'REQUESTED' && (
                      <button 
                        onClick={() => handleApprove(ret.id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Approve Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {returns.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500">No return requests pending.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}