import { useState } from "react";
import { loginUser } from "../api/auth.api";
import { setTokens } from "../utils/auth";
import ThemeToggle from "../components/ThemeToggle";
import toast from "react-hot-toast";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await loginUser(email, password);
      setTokens(data.accessToken, data.refreshToken);
      toast.success("Login successful");
      window.location.href = "/incidents";
    } catch {
      toast.error("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center
                 bg-gray-100 dark:bg-gray-900"
    >
      {/* 🌙 Theme Toggle (top-right) */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      {/* Login Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800
                   text-gray-800 dark:text-gray-100
                   p-6 rounded-lg shadow-md w-96"
      >
        <h2 className="text-2xl font-bold mb-4 text-center">
          Login
        </h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-3 rounded
                     border border-gray-300 dark:border-gray-600
                     bg-white dark:bg-gray-700
                     text-gray-800 dark:text-gray-100
                     focus:outline-none focus:ring-2
                     focus:ring-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 mb-4 rounded
                     border border-gray-300 dark:border-gray-600
                     bg-white dark:bg-gray-700
                     text-gray-800 dark:text-gray-100
                     focus:outline-none focus:ring-2
                     focus:ring-blue-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700
                     text-white p-2 rounded
                     disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;
