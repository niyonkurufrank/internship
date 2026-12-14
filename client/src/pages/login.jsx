import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const res = await api.post("/auth/login", { email, password });
            if (res.data.success) {
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("user", JSON.stringify(res.data.user));
                navigate("/dashboard");
            }
        } catch (error) {
            setMessage(error.response?.data?.message || "Login failed, try again");
        }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "32px" }}>
                <h1 style={{ textAlign: "center" }}>Saving Tracker</h1>
                <p style={{ textAlign: "center", marginBottom: "10px" }}>Save money and reach your goals.</p>

                <form onSubmit={handleLogin}>
                    <label htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label htmlFor="login-password">Password</label>
                    <input
                        id="login-password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
                        <Link to="/forgot-password">Forgot password?</Link>
                    </div>
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }}>Login</button>
                </form>

                {message && <p style={{ color: "#F87171", textAlign: "center", marginTop: "12px" }}>{message}</p>}

                <p style={{ textAlign: "center", marginTop: "18px" }}>
                    No account? <Link to="/signup">Sign Up</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;