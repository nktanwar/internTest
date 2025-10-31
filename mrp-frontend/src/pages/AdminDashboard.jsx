import { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import api from "../api/axios";

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "PRODUCTION_PLANNER",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // ✅ Fetch existing users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/auth/users");
        setUsers(res.data || []);
      } catch (err) {
        console.error("Failed to load users:", err);
      }
    };
    fetchUsers();
  }, []);

  // ✅ Create new user
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await api.post("/auth/register", form);
      setMessage(res.data.message || "User created successfully ✅");
      setUsers((prev) => [...prev, form]); // update UI
      setForm({ username: "", password: "", role: "PRODUCTION_PLANNER" });
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Failed to create user");
      console.error("Create user failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete user
  const handleDelete = async (username) => {
    if (!window.confirm(`Are you sure you want to delete user "${username}"?`)) return;

    try {
      await api.delete(`/auth/users/${username}`);
      setUsers((prev) => prev.filter((u) => u.username !== username));
      setMessage(`User "${username}" deleted successfully ✅`);
    } catch (err) {
      console.error("Delete user failed:", err);
      setMessage(err.response?.data?.message || "❌ Failed to delete user");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-700">Admin Dashboard</h1>
          <button
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>

        {/* Create User Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow-lg mb-8"
        >
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Create New User
          </h2>

          <input
            type="text"
            placeholder="Username"
            className="border p-2 w-full mb-3 rounded"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="border p-2 w-full mb-3 rounded"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />

          <select
            className="border p-2 w-full mb-4 rounded"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="PRODUCTION_PLANNER">Production Planner</option>
            <option value="PROCUREMENT_MANAGER">Procurement Manager</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded text-white transition ${
              loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Creating..." : "Create User"}
          </button>

          {message && (
            <p
              className={`mt-3 text-sm ${
                message.includes("✅") ? "text-green-600" : "text-red-600"
              }`}
            >
              {message}
            </p>
          )}
        </form>

        {/* Existing Users */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-semibold mb-3 text-gray-700">Existing Users</h2>
          {users.length > 0 ? (
            <ul>
              {users.map((u, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center border-b py-2 text-gray-700"
                >
                  <span>
                    {u.username} —{" "}
                    <span className="text-gray-500 text-sm">{u.role}</span>
                  </span>
                  <button
                    onClick={() => handleDelete(u.username)}
                    className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded transition"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">No users yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
