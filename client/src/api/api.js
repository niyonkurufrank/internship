import axios from "axios";

const api = axios.create({
    baseURL: "/api/v1",
});

let showLoadingFn = null;
let hideLoadingFn = null;

export const setLoadingHandlers = (show, hide) => {
    showLoadingFn = show;
    hideLoadingFn = hide;
};

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (showLoadingFn) showLoadingFn(config.loadingText || "Please wait...");
    return config;
});

api.interceptors.response.use(
    (response) => {
        if (hideLoadingFn) hideLoadingFn();
        return response;
    },
    (error) => {
        if (hideLoadingFn) hideLoadingFn();
        return Promise.reject(error);
    }
);

export default api;