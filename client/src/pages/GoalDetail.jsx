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
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [showEdit, setShowEdit] = useState(false);
    const [editName, setEditName] = useState("");
    const [editTarget, setEditTarget] = useState("");
    const [editDeadline, setEditDeadline] = useState("");

    const loadData = async () => {
        setLoading(true);
        try {
            const [goalRes, depositsRes] = await Promise.all([
                api.get(`/goals/${id}`),
                api.get(`/deposits/${id}`)
            ]);
            setGoal(goalRes.data.goal);
            setDeposits(depositsRes.data.deposits || []);
            setEditName(goalRes.data.goal.name);
            setEditTarget(goalRes.data.goal.targetAmount);
            setEditDeadline(goalRes.data.goal.deadline ? goalRes.data.goal.deadline.split("T")[0] : "");
        } catch (error) {
            setIsError(true);
            setMessage(error.response?.data?.message || error.message || "Failed to load goal details");
            if (error.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login", { replace: true });
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const handleAddDeposit = async (e) => {
        e.preventDefault();
        setMessage("");
        setIsError(false);

        if (Number(amount) <= 0) {
            setIsError(true);
            setMessage("Amount must be greater than 0");
            return;
        }

        try {
            const res = await api.post(`/deposits/${id}`, { amount: Number(amount) });
            if (res.data.success) {
                setAmount("");
                setMessage("Deposit added successfully");
                loadData();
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
                deadline: editDeadline
            });
            if (res.data.success) {
                setShowEdit(false);
                setMessage("Goal updated successfully");
                loadData();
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
        } catch (error) {
            setIsError(true);
            setMessage("Failed to delete goal");
        }
    };

    const handleDeleteDeposit = async (depositId) => {
        if (!window.confirm("Delete this deposit?")) return;
        try {
            await api.delete(`/deposits/${id}/${depositId}`);
            loadData();
        } catch (error) {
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

    return (
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
            <Link to="/dashboard">Back to Dashboard</Link>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
                <h1>{goal.name}</h1>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button onClick={() => setShowEdit(!showEdit)}>Edit</button>
                    <button onClick={handleDelete}>Delete Goal</button>
                </div>
            </div>

            {message && <p style={{ color: isError ? "red" : "green" }}>{message}</p>}

            <div style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px", margin: "20px 0" }}>
                <p><strong>Saved:</strong> {goal.currentAmount} / {goal.targetAmount} RWF</p>
                <p><strong>Remaining:</strong> {remaining} RWF</p>
                <p><strong>Deadline:</strong> {new Date(goal.deadline).toLocaleDateString()}</p>
                <p><strong>Status:</strong> {goal.status}</p>
                <div style={{ background: "#eee", height: "12px", borderRadius: "6px", overflow: "hidden" }}>
                    <div style={{ width: `${progress}%`, background: goal.status === "completed" ? "green" : "#007bff", height: "100%" }}></div>
                </div>
                <p>{progress}% completed</p>
            </div>

            {showEdit && (
                <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px", marginBottom: "20px" }}>
                    <h3>Edit Goal</h3>
                    <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} required />
                    <input type="number" value={editTarget} onChange={(e) => setEditTarget(e.target.value)} required />
                    <input type="date" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} required />
                    <button type="submit">Save Changes</button>
                </form>
            )}

            <h2>Add Deposit</h2>
            <form onSubmit={handleAddDeposit} style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                <input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                />
                <button type="submit">Add Deposit</button>
            </form>

            <h2>Deposits</h2>
            {deposits.length === 0 ? (
                <p>No deposits yet.</p>
            ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left", padding: "8px" }}>Amount</th>
                            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left", padding: "8px" }}>Date</th>
                            <th style={{ borderBottom: "1px solid #ccc", textAlign: "left", padding: "8px" }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {deposits.map((d) => (
                            <tr key={d._id}>
                                <td style={{ padding: "8px" }}>{d.amount} RWF</td>
                                <td style={{ padding: "8px" }}>{new Date(d.createdAt).toLocaleDateString()}</td>
                                <td style={{ padding: "8px" }}>
                                    <button onClick={() => handleDeleteDeposit(d._id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default GoalDetails;