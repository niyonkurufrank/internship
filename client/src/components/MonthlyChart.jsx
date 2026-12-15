function MonthlyChart({ deposits }) {
    const now = new Date();
    const monthStarts = Array.from(
        { length: 12 },
        (_, index) => new Date(now.getFullYear(), now.getMonth() - 11 + index, 1)
    );
    const monthKeys = new Map(
        monthStarts.map((month, index) => [`${month.getFullYear()}-${month.getMonth()}`, index])
    );
    const totals = new Array(12).fill(0);

    deposits.forEach((deposit) => {
        const date = new Date(deposit.date);
        if (!Number.isNaN(date.getTime())) {
            const monthIndex = monthKeys.get(`${date.getFullYear()}-${date.getMonth()}`);
            if (monthIndex !== undefined) {
                totals[monthIndex] += Number(deposit.amount) || 0;
            }
        }
    });

    const max = Math.max(...totals, 1);
    const monthLabels = monthStarts.map((month) =>
        month.toLocaleDateString(undefined, { month: "short", year: "2-digit" })
    );

    return (
        <div className="card" style={{ margin: "20px 0" }}>
            <h3>Monthly Deposits</h3>
            <p>Your deposit activity over the last 12 months</p>
            <div role="group" aria-label="Deposits over the last 12 months" style={{ overflowX: "auto" }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: "10px", height: "140px", minWidth: "540px", marginTop: "15px" }}>
                    {totals.map((total, index) => (
                        <div key={monthLabels[index]} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "5px" }}>
                            <span style={{ fontSize: "11px", color: "#A1A1AA" }}>{total > 0 ? total : ""}</span>
                            <div style={{ width: "100%", height: `${(total / max) * 100}px`, minHeight: total > 0 ? "8px" : "2px", background: total > 0 ? "linear-gradient(180deg, #A855F7, #E879F9)" : "#2E2942", borderRadius: "6px 6px 0 0" }}></div>
                            <span style={{ fontSize: "11px", color: "#A1A1AA" }}>{monthLabels[index]}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default MonthlyChart;
