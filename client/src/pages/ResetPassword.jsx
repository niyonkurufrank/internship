import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import api from "../api/api";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);

        if (newPassword !== confirmPassword) {
            setIsError(true);
            setMessage("Passwords do not match");
            return;
        }

        if (!token) {
            setIsError(true);
            setMessage("Invalid reset link. Please request a new one.");
            return;
        }

        try {
            const res = await api.post("/auth/reset-password", { token, password: newPassword });
            setMessage(res.data.message);
            setTimeout(() => navigate("/login"), 2000);
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || "Reset failed, try again");
        }
    };

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
            <div className="card" style={{ width: "100%", maxWidth: "440px", padding: "32px" }}>
                <h2 style={{ textAlign: "center" }}>Reset Password</h2>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="reset-password">New password</label>
                    <input
                        id="reset-password"
                        type="password"
                        placeholder="New password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        minLength={6}
                        required
                    />
                    <label htmlFor="confirm-password">Confirm new password</label>
                    <input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        minLength={6}
                        required
                    />
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }}>Reset Password</button>
                </form>

                {message && <p style={{ color: isError ? "#F87171" : "#4ADE80", textAlign: "center", marginTop: "12px" }}>{message}</p>}

                <p style={{ textAlign: "center", marginTop: "18px" }}>
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ResetPassword;