import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);

        try {
            const res = await api.post("/auth/forgot-password", { email });
            setMessage(res.data.message);
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || "Failed to send reset link");
        }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "32px" }}>
                <h1 style={{ textAlign: "center" }}>Forgot Password</h1>
                <p style={{ textAlign: "center", marginBottom: "20px" }}>Enter your email. We will send you a reset link.</p>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="forgot-email">Email</label>
                    <input id="forgot-email" type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }}>Send Reset Link</button>
                </form>

                {message && <p style={{ color: isError ? "#F87171" : "#4ADE80", textAlign: "center", marginTop: "12px" }}>{message}</p>}

                <p style={{ textAlign: "center", marginTop: "18px" }}>
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;