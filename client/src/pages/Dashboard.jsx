import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [goals, setGoals] = useState([]);
    const [filter, setFilter] = useState("all");
    const [sortBy, setSortBy] = useState("created");
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [targetAmount, setTargetAmount] = useState("");
    const [deadline, setDeadline] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const loadData = async () => {
        try {
            const dashRes = await api.get("/dashboard");
            setDashboard(dashRes.data.dashboard);

            let url = "/goals";
            if (filter !== "all") {
                url += `?status=${filter}`;
            }
            if (sortBy !== "created") {
                url += (filter !== "all" ? "&" : "?") + `sortBy=${sortBy}`;
            }
            const goalsRes = await api.get(url);
            setGoals(goalsRes.data.goals);
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
                return;
            }

            setMessage(error.response?.data?.message || error.message || "Failed to load dashboard");
        }
    };

    useEffect(() => {
        loadData();
    }, [filter, sortBy]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const handleCreateGoal = async (e) => {
        e.preventDefault();
        setMessage("");
        try {
            const res = await api.post("/goals", {
                name,
                targetAmount: Number(targetAmount),
                deadline
            });
            if (res.data.success) {
                setName("");
                setTargetAmount("");
                setDeadline("");
                setShowForm(false);
                loadData();
            }
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to create goal");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this goal?")) return;
        try {
            await api.delete(`/goals/${id}`);
            loadData();
        } catch (error) {
            setMessage("Failed to delete goal");
        }
    };

    return (
        <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1>Saving Tracker</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>

            {dashboard && (
                <div style={{ display: "flex", gap: "15px", margin: "20px 0", flexWrap: "wrap" }}>
                    <div style={{ border: "1px solid #ccc", padding: "15px", flex: 1 }}>
                        <h3>Total Savings</h3>
                        <p>{dashboard.totalSavings} RWF</p>
                    </div>
                    <div style={{ border: "1px solid #ccc", padding: "15px", flex: 1 }}>
                        <h3>Active Goals</h3>
                        <p>{dashboard.activeGoals}</p>
                    </div>
                    <div style={{ border: "1px solid #ccc", padding: "15px", flex: 1 }}>
                        <h3>Completed Goals</h3>
                        <p>{dashboard.completedGoals}</p>
                    </div>
                    <div style={{ border: "1px solid #ccc", padding: "15px", flex: 1 }}>
                        <h3>Total Target</h3>
                        <p>{dashboard.totalTarget} RWF</p>
                    </div>
                </div>
            )}

            <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="all">All Goals</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                </select>

                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="created">Sort by Created</option>
                    <option value="deadline">Sort by Deadline</option>
                    <option value="progress">Sort by Progress</option>
                </select>

                <button onClick={() => setShowForm(!showForm)}>
                    {showForm ? "Cancel" : "New Goal"}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleCreateGoal} style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px", maxWidth: "400px" }}>
                    <input
                        type="text"
                        placeholder="Goal name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <input
                        type="number"
                        placeholder="Target amount"
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                        required
                    />
                    <input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        required
                    />
                    <button type="submit">Create Goal</button>
                </form>
            )}

            {message && <p style={{ color: "red" }}>{message}</p>}

            <h2>Goals</h2>
            {goals.length === 0 ? (
                <p>No goals yet. Create your first goal.</p>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "15px" }}>
                    {goals.map((goal) => {
                        const progress = goal.targetAmount > 0
                            ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                            : 0;
                        return (
                            <div key={goal._id} style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px" }}>
                                <h3>{goal.name}</h3>
                                <p>{goal.currentAmount} / {goal.targetAmount} RWF</p>
                                <p>Deadline: {new Date(goal.deadline).toLocaleDateString()}</p>
                                <p>Status: {goal.status}</p>
                                <div style={{ background: "#eee", height: "10px", borderRadius: "5px", overflow: "hidden" }}>
                                    <div style={{ width: `${progress}%`, background: goal.status === "completed" ? "green" : "#007bff", height: "100%" }}></div>
                                </div>
                                <p>{progress}%</p>
                                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                                    <Link to={`/goals/${goal._id}`}>View Details</Link>
                                    <button onClick={() => handleDelete(goal._id)}>Delete</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Dashboard;