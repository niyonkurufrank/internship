import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div style={{
            background: "#1E1A2E",
            borderBottom: "1px solid #2E2942",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px"
        }}>
            <Link to="/dashboard" style={{ fontSize: "20px", fontWeight: "bold", color: "#fff" }}>
                Saving Tracker
            </Link>

            <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                <Link to="/dashboard">Dashboard</Link>
                {user && <span style={{ color: "#A1A1AA" }}>{user.name || user.email}</span>}
                <button onClick={handleLogout}>Logout</button>
            </div>
        </div>
    );
}

export default Navbar;
