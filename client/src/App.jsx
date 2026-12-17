import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Login from "./pages/login";
import Signup from "./pages/signup";
import ForgotPassword from "./pages/ForgotPages";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import GoalDetails from "./pages/GoalDetail";
import Navbar from "./components/Navbar";
import { LoadingProvider, useLoading } from "./context/LoadingContext";
import { setLoadingHandlers } from "./api/api";

function SetupLoading() {
    const { showLoading, hideLoading } = useLoading();
    useEffect(() => {
        setLoadingHandlers(showLoading, hideLoading);
    }, [showLoading, hideLoading]);
    return null;
}

function Layout() {
    const location = useLocation();
    const hideNavbar = ["/login", "/signup", "/forgot-password", "/reset-password"].includes(location.pathname);
    const token = localStorage.getItem("token");
    return (
        <>
            {!hideNavbar && <Navbar />}
            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/goals/:id" element={token ? <GoalDetails /> : <Navigate to="/login" />} />
            </Routes>
        </>
    );
}

function App() {
    return (
        <LoadingProvider>
            <BrowserRouter>
                <SetupLoading />
                <Layout />
            </BrowserRouter>
        </LoadingProvider>
    );
}

export default App;