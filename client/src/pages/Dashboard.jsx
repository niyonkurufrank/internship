import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import MonthlyChart from "../components/MonthlyChart";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [goals, setGoals] = useState([]);
    const [allDeposits, setAllDeposits] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [sortBy, setSortBy] = useState("deadline");
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState("");
    const [targetAmount, setTargetAmount] = useState("");
    const [deadline, setDeadline] = useState("");
    const [category, setCategory] = useState("Other");
    const [message, setMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        let ignore = false;

        const fetchData = async () => {
            let url = "/goals";
            if (filter !== "all") {
                url += `?status=${filter}`;
            }
            if (sortBy !== "created") {
                url += (filter !== "all" ? "&" : "?") + `sortBy=${sortBy}`;
            }

            try {
                const [dashRes, goalsRes, depositsRes] = await Promise.all([
                    api.get("/dashboard"),
                    api.get(url),
                    api.get("/deposits")
                ]);
                if (ignore) return;

                setDashboard(dashRes.data.dashboard);
                setGoals(goalsRes.data.goals);
                setAllDeposits(depositsRes.data.deposits || []);
            } catch (error) {
                if (ignore) return;

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                    return;
                }

                setMessage(error.response?.data?.message || error.message || "Failed to load dashboard");
            }
        };

        fetchData();
        return () => {
            ignore = true;
        };
    }, [filter, sortBy, navigate, reloadKey]);

    useEffect(() => {
        if (!showForm) return undefined;

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setShowForm(false);
            }
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [showForm]);

    const handleCreateGoal = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!name.trim()) {
            setMessage("Goal name is required");
            return;
        }

        const numericTarget = Number(targetAmount);
        if (!Number.isFinite(numericTarget) || numericTarget < 1) {
            setMessage("Target amount must be at least 1");
            return;
        }

        if (!deadline) {
            setMessage("Deadline is required");
            return;
        }

        const deadlineDate = new Date(`${deadline}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= today) {
            setMessage("Deadline must be in the future");
            return;
        }

        try {
            const res = await api.post("/goals", {
                name: name.trim(),
                targetAmount: numericTarget,
                deadline,
                category
            });
            if (res.data.success) {
                setName("");
                setTargetAmount("");
                setDeadline("");
                setCategory("Other");
                setShowForm(false);
                setReloadKey((key) => key + 1);
            }
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to create goal");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this goal?")) return;
        try {
            await api.delete(`/goals/${id}`);
            setReloadKey((key) => key + 1);
        } catch {
            setMessage("Failed to delete goal");
        }
    };

    const filteredGoals = goals.filter((goal) =>
        goal.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div>
                    <h1>Overview</h1>
                    <p>Track your savings goals and monthly deposits</p>
                </div>
                <button onClick={() => setShowForm(!showForm)}>
                    {showForm ? "Cancel" : "+ New Goal"}
                </button>
            </div>

            {dashboard && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "15px", margin: "24px 0" }}>
                    <div className="card">
                        <p>Total Savings</p>
                        <h2 style={{ margin: 0 }}>{dashboard.totalSavings} RWF</h2>
                    </div>
                    <div className="card">
                        <p>Active Goals</p>
                        <h2 style={{ margin: 0 }}>{dashboard.activeGoals}</h2>
                        <p>Currently in progress</p>
                    </div>
                    <div className="card">
                        <p>Completed Goals</p>
                        <h2 style={{ margin: 0 }}>{dashboard.completedGoals}</h2>
                        <p style={{ color: "#4ADE80" }}>Goals reached</p>
                    </div>
                    <div className="card">
                        <p>Total Target</p>
                        <h2 style={{ margin: 0 }}>{dashboard.totalTarget} RWF</h2>
                    </div>
                </div>
            )}

            <MonthlyChart deposits={allDeposits} />

            <div style={{ display: "flex", gap: "10px", margin: "20px 0", flexWrap: "wrap" }}>
                <input
                    type="text"
                    placeholder="Search goals..."
                    aria-label="Search goals"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ maxWidth: "300px" }}
                />
                <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ maxWidth: "180px" }}>
                    <option value="all">All Goals</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                </select>

                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ maxWidth: "200px" }}>
                    <option value="deadline">Sort by: Deadline</option>
                    <option value="created">Sort by: Created</option>
                    <option value="progress">Sort by: Progress</option>
                </select>
            </div>

            {showForm && (
                <div
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setShowForm(false);
                    }}
                    style={{
                        position: "fixed",
                        inset: 0,
                        zIndex: 1000,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "20px",
                        background: "rgba(10, 8, 18, 0.75)"
                    }}
                >
                    <div className="card" role="dialog" aria-modal="true" aria-labelledby="new-goal-title" style={{ width: "100%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                            <h2 id="new-goal-title" style={{ margin: 0 }}>New Goal</h2>
                            <button type="button" onClick={() => setShowForm(false)} aria-label="Close new goal form">×</button>
                        </div>
                        <form onSubmit={handleCreateGoal}>
                            <label htmlFor="goal-name">Goal name</label>
                            <input
                                id="goal-name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                            <label htmlFor="goal-target">Target amount</label>
                            <input
                                id="goal-target"
                                type="number"
                                min="1"
                                value={targetAmount}
                                onChange={(e) => setTargetAmount(e.target.value)}
                                required
                            />
                            <label htmlFor="goal-deadline">Deadline</label>
                            <input
                                id="goal-deadline"
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                required
                            />
                            <label htmlFor="goal-category">Category</label>
                            <select id="goal-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option value="Education">Education</option>
                                <option value="Traveling">Traveling</option>
                                <option value="Emergency">Emergency</option>
                                <option value="Equipment">Equipment</option>
                                <option value="Other">Other</option>
                            </select>
                            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                                <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, background: "#2E2942" }}>
                                    Cancel
                                </button>
                                <button type="submit" style={{ flex: 1 }}>Create Goal</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {message && (
                <div role="alert" aria-live="assertive" className="card" style={{ position: "fixed", top: "16px", right: "16px", zIndex: 1100, maxWidth: "min(420px, calc(100vw - 32px))", display: "flex", alignItems: "center", gap: "12px", borderColor: "#F87171" }}>
                    <p style={{ color: "#F87171", flex: 1 }}>{message}</p>
                    <button type="button" onClick={() => setMessage("")} aria-label="Dismiss message" style={{ padding: "4px 10px" }}>×</button>
                </div>
            )}

            <h2>Goals</h2>
            {filteredGoals.length === 0 ? (
                <div className="card" style={{ textAlign: "center" }}>
                    <p>{goals.length === 0 ? "No goals yet. Create your first goal." : "No goals match your search."}</p>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "15px" }}>
                    {filteredGoals.map((goal) => {
                        const progress = goal.targetAmount > 0
                            ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                            : 0;
                        const isCompleted = goal.status === "completed" || progress >= 100;
                        return (
                            <div key={goal._id} className="card" style={{ border: isCompleted ? "2px solid #4ADE80" : "1px solid #2E2942" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                                    <h3>{goal.name}</h3>
                                    {isCompleted
                                        ? <span className="badge-completed">Completed • 100%</span>
                                        : <span className="badge-active">Active • {progress}%</span>}
                                </div>
                                <p>{goal.currentAmount} / {goal.targetAmount} RWF</p>
                                <p>Category: {goal.category || "Other"} • Due: {new Date(goal.deadline).toLocaleDateString()}</p>
                                <div style={{ background: "#2E2942", height: "10px", borderRadius: "5px", overflow: "hidden", marginTop: "10px" }}>
                                    <div style={{ width: `${progress}%`, background: isCompleted ? "#4ADE80" : "linear-gradient(90deg, #A855F7, #E879F9)", height: "100%" }}></div>
                                </div>
                                <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                                    <Link to={`/goals/${goal._id}`}>View Details</Link>
                                    <button onClick={() => handleDelete(goal._id)} style={{ padding: "6px 12px", fontSize: "13px" }}>Delete</button>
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