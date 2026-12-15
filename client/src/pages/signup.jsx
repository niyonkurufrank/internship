import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Signup() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const res = await api.post("/auth/signup", { name, email, password });
            if (res.data.success) {
                localStorage.setItem("token", res.data.token);
                localStorage.setItem("user", JSON.stringify(res.data.user));
                navigate("/dashboard");
            }
        } catch (error) {
            setMessage(error.response?.data?.message || "Signup failed, try again");
        }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "32px" }}>
                <h1 style={{ textAlign: "center" }}>Saving Tracker</h1>
                <h2 style={{ textAlign: "center" }}>Sign Up</h2>

                <form onSubmit={handleSignup}>
                    <label htmlFor="signup-name">Name</label>
                    <input
                        id="signup-name"
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <label htmlFor="signup-email">Email</label>
                    <input
                        id="signup-email"
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label htmlFor="signup-password">Password</label>
                    <input
                        id="signup-password"
                        type="password"
                        placeholder="Password (min 6)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }}>Create Account</button>
                </form>

                {message && <p style={{ color: "#F87171", textAlign: "center", marginTop: "12px" }}>{message}</p>}

                <p style={{ textAlign: "center", marginTop: "18px" }}>
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Signup;