import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/api";

function GoalDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [goal, setGoal] = useState(null);
    const [deposits, setDeposits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [editName, setEditName] = useState("");
    const [editTarget, setEditTarget] = useState("");
    const [editDeadline, setEditDeadline] = useState("");
    const [editCategory, setEditCategory] = useState("Other");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let ignore = false;

        const fetchData = async () => {
            try {
                const [goalRes, depositsRes] = await Promise.all([
                    api.get(`/goals/${id}`),
                    api.get(`/deposits/${id}`)
                ]);
                if (ignore) return;

                setGoal(goalRes.data.goal);
                setDeposits(depositsRes.data.deposits || []);
                setEditName(goalRes.data.goal.name);
                setEditTarget(goalRes.data.goal.targetAmount);
                setEditDeadline(goalRes.data.goal.deadline ? goalRes.data.goal.deadline.split("T")[0] : "");
                setEditCategory(goalRes.data.goal.category || "Other");
            } catch (error) {
                if (ignore) return;

                setIsError(true);
                setMessage(error.response?.data?.message || error.message || "Failed to load goal details");
                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login", { replace: true });
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchData();
        return () => {
            ignore = true;
        };
    }, [id, navigate, reloadKey]);

    const handleAddDeposit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);

        if (Number(amount) <= 0) {
            setIsError(true);
            setMessage("Amount must be greater than 0");
            return;
        }

        if (isCompleted || Number(amount) > remaining) {
            setIsError(true);
            setMessage(isCompleted
                ? "This goal is already completed"
                : "Deposit amount cannot exceed the remaining goal amount");
            return;
        }

        try {
            const res = await api.post(`/deposits/${id}`, { amount: Number(amount), note });
            if (res.data.success) {
                setGoal(res.data.goal);
                setAmount("");
                setNote("");
                setMessage("Deposit added successfully");
                setReloadKey((key) => key + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || "Failed to add deposit");
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);
        try {
            const res = await api.put(`/goals/${id}`, {
                name: editName,
                targetAmount: Number(editTarget),
                deadline: editDeadline,
                category: editCategory
            });
            if (res.data.success) {
                setShowEdit(false);
                setMessage("Goal updated successfully");
                setReloadKey((key) => key + 1);
            }
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || "Failed to update goal");
        }
    };

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this goal?")) return;
        try {
            await api.delete(`/goals/${id}`);
            navigate("/dashboard");
        } catch {
            setIsError(true);
            setMessage("Failed to delete goal");
        }
    };

    const handleDeleteDeposit = async (depositId) => {
        if (!window.confirm("Delete this deposit?")) return;
        try {
            await api.delete(`/deposits/${id}/${depositId}`);
            setReloadKey((key) => key + 1);
        } catch {
            setIsError(true);
            setMessage("Failed to delete deposit");
        }
    };

    if (loading && !goal) return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading...</p>;
    if (!goal) {
        return (
            <div style={{ maxWidth: "800px", margin: "50px auto", padding: "20px" }}>
                <p style={{ color: "red" }}>{message || "Goal not found"}</p>
                <Link to="/dashboard">Back to Dashboard</Link>
            </div>
        );
    }

    const progress = goal.targetAmount > 0
        ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
        : 0;
    const remaining = goal.targetAmount - goal.currentAmount;
    const isCompleted = goal.status === "completed" || progress >= 100;

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "24px" }}>
            <Link to="/dashboard">Back to Dashboard</Link>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "15px", flexWrap: "wrap", gap: "10px" }}>
                <h1 style={{ margin: 0 }}>{goal.name}</h1>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button onClick={() => setShowEdit(!showEdit)}>Edit</button>
                    <button onClick={handleDelete}>Delete Goal</button>
                </div>
            </div>

            {isCompleted && (
                <div className="card" style={{ border: "2px solid #4ADE80", background: "#14281A", marginTop: "20px", textAlign: "center" }}>
                    <h3 style={{ color: "#4ADE80" }}>Goal Completed</h3>
                    <p>You reached your target. Congratulations.</p>
                </div>
            )}

            {message && (
                <div
                    role={isError ? "alert" : "status"}
                    aria-live={isError ? "assertive" : "polite"}
                    className="card"
                    style={{
                        position: "fixed",
                        top: "16px",
                        right: "16px",
                        zIndex: 1100,
                        maxWidth: "min(420px, calc(100vw - 32px))",
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        borderColor: isError ? "#F87171" : "#4ADE80"
                    }}
                >
                    <p style={{ color: isError ? "#F87171" : "#4ADE80", flex: 1 }}>{message}</p>
                    <button type="button" onClick={() => setMessage("")} aria-label="Dismiss message" style={{ padding: "4px 10px" }}>×</button>
                </div>
            )}

            <div className="card" style={{ marginTop: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "15px" }}>
                    <div>
                        <p>Saved</p>
                        <h2 style={{ margin: 0 }}>{goal.currentAmount} / {goal.targetAmount} RWF</h2>
                    </div>
                    <div>
                        <p>Remaining</p>
                        <h2 style={{ margin: 0 }}>{remaining} RWF</h2>
                    </div>
                    <div>
                        <p>Category</p>
                        <h3 style={{ margin: 0 }}>{goal.category || "Other"}</h3>
                    </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "15px" }}>
                    <p>Progress</p>
                    <p>{progress}%</p>
                </div>
                <div style={{ background: "#2E2942", height: "12px", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ width: `${progress}%`, background: isCompleted ? "#4ADE80" : "linear-gradient(90deg, #A855F7, #E879F9)", height: "100%" }}></div>
                </div>
                <p style={{ marginTop: "8px" }}>
                    Deadline: {new Date(goal.deadline).toLocaleDateString()} • Status: {goal.status}
                </p>
            </div>

            {showEdit && (
                <form onSubmit={handleUpdate} className="card" style={{ marginTop: "20px" }}>
                    <h3>Edit Goal</h3>
                    <label htmlFor="edit-goal-name">Name</label>
                    <input id="edit-goal-name" type="text" value={editName} onChange={(e) => setEditName(e.target.value)} required />
                    <label htmlFor="edit-goal-target">Target</label>
                    <input id="edit-goal-target" type="number" min="1" value={editTarget} onChange={(e) => setEditTarget(e.target.value)} required />
                    <label htmlFor="edit-goal-deadline">Deadline</label>
                    <input id="edit-goal-deadline" type="date" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} required />
                    <label htmlFor="edit-goal-category">Category</label>
                    <select id="edit-goal-category" value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
                        <option value="Education">Education</option>
                        <option value="Traveling">Traveling</option>
                        <option value="Emergency">Emergency</option>
                        <option value="Equipment">Equipment</option>
                        <option value="Other">Other</option>
                    </select>
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }}>Save Changes</button>
                </form>
            )}

            <div className="card" style={{ marginTop: "20px" }}>
                <h3>Add Deposit</h3>
                <form onSubmit={handleAddDeposit}>
                    <label htmlFor="deposit-amount">Amount (RWF)</label>
                    <input
                        id="deposit-amount"
                        type="number"
                        placeholder="0"
                        min="1"
                        max={remaining}
                        step="1"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        disabled={isCompleted || remaining <= 0}
                        required
                    />
                    <label htmlFor="deposit-note">Note (optional)</label>
                    <input
                        id="deposit-note"
                        type="text"
                        placeholder="e.g., payday deposit"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        disabled={isCompleted || remaining <= 0}
                    />
                    <button type="submit" style={{ width: "100%", marginTop: "20px" }} disabled={isCompleted || remaining <= 0}>
                        {isCompleted || remaining <= 0 ? "Goal completed" : "Add Deposit"}
                    </button>
                </form>
            </div>

            <h2>Deposits History</h2>
            {deposits.length === 0 ? (
                <div className="card" style={{ textAlign: "center" }}>
                    <h3>No deposits yet</h3>
                    <p>Your deposits will appear here once you add your first deposit.</p>
                </div>
            ) : (
                <div className="card">
                    {deposits.map((deposit) => (
                        <div key={deposit._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", padding: "12px 0", borderBottom: "1px solid #2E2942" }}>
                            <div>
                                <p style={{ color: "#fff", fontWeight: "bold" }}>{deposit.amount} RWF</p>
                                <p>
                                    {deposit.note || "No note"} • {new Date(deposit.date).toLocaleDateString()}
                                </p>
                            </div>
                            <button onClick={() => handleDeleteDeposit(deposit._id)} style={{ padding: "6px 12px", fontSize: "13px" }}>
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default GoalDetails;