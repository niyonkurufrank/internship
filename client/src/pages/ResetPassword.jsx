import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/api";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);

        if (password !== confirmPassword) {
            setIsError(true);
            setMessage("Passwords do not match");
            return;
        }

        try {
            const res = await api.post("/auth/reset-password", { token, password });
            setMessage(res.data.message);
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || "Failed to reset password");
        }
    };

    return (
        <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
            <h1>Saving Tracker</h1>
            <h2>Set a new password</h2>

            {token ? (
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <input
                        type="password"
                        placeholder="New password (at least 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={6}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        minLength={6}
                        required
                    />
                    <button type="submit">Reset Password</button>
                </form>
            ) : (
                <p style={{ color: "red" }}>This reset link is missing its token. Request a new one.</p>
            )}

            {message && <p style={{ color: isError ? "red" : "green" }}>{message}</p>}

            <p>
                <Link to="/login">Back to Login</Link>
            </p>
        </div>
    );
}

export default ResetPassword;