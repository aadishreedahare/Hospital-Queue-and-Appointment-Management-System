import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-16 p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-6 text-primary-700">Register</h1>
      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className="w-full border rounded px-3 py-2" placeholder="Full name" value={form.name} onChange={update("name")} required />
        <input
          className="w-full border rounded px-3 py-2"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={update("email")}
          required
        />
        <input className="w-full border rounded px-3 py-2" placeholder="Phone" value={form.phone} onChange={update("phone")} required />
        <input
          className="w-full border rounded px-3 py-2"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={update("password")}
          required
        />
        <button className="w-full bg-primary-600 text-white py-2 rounded hover:bg-primary-700">Register</button>
      </form>
      <p className="text-sm mt-4">
        Already have an account?{" "}
        <Link to="/login" className="text-primary-600">
          Login
        </Link>
      </p>
      <p className="text-xs text-gray-500 mt-2">The first person to register becomes hospital staff automatically.</p>
    </div>
  );
}
