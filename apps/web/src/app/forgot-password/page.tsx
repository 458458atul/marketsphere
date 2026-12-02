"use client";
import { useState } from "react";
import axios from "axios";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(""); // Token save karne ke liye

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");
    setResetToken(""); // Purana token clear karo
    
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/forgot-password`, { email });
      setMessage(res.data.message);
      if (res.data.test_token) {
        setResetToken(res.data.test_token); // Token ko state me save karo
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Forgot Password</h1>
        
        {message && <p className="text-green-600 text-sm mb-4 text-center bg-green-50 p-2 rounded">{message}</p>}
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition disabled:bg-gray-400">
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {/* Token aane ke baad ye button dikhega */}
        {resetToken && (
          <div className="mt-6 border-t pt-4">
            <p className="text-sm text-gray-600 mb-2 text-center">Sandbox Mode: Click below to reset password</p>
            <Link 
              href={`/reset-password?token=${resetToken}`}
              className="block w-full text-center bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition"
            >
              Proceed to Reset Password
            </Link>
          </div>
        )}

        <p className="mt-4 text-center text-sm text-gray-600">
          Remember your password? <Link href="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}