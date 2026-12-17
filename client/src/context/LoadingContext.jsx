import { createContext, useContext, useState } from "react";
import LoadingOverlay from "../components/LoadingOverlay";

const LoadingContext = createContext();

export function useLoading() {
    return useContext(LoadingContext);
}

export function LoadingProvider({ children }) {
    const [isLoading, setIsLoading] = useState(false);
    const [loadingText, setLoadingText] = useState("Please wait...");

    const showLoading = (text) => {
        if (text) setLoadingText(text);
        setIsLoading(true);
    };

    const hideLoading = () => {
        setIsLoading(false);
        setLoadingText("Please wait...");
    };

    return (
        <LoadingContext.Provider value={{ showLoading, hideLoading, isLoading }}>
            {children}
            {isLoading && <LoadingOverlay text={loadingText} />}
        </LoadingContext.Provider>
    );
}