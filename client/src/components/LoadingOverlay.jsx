function LoadingOverlay({ text }) {
    return (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap- bg-dark/85 backdrop-blur-sm px-5 text-center">
            <div className="relative h-20 w-20">
                <div className="absolute inset-0 rounded-full border-4 border-border border-t-primary border-r-pinky animate-spin-slow"></div>
                <div className="absolute top-1/2 left-1/2 flex h- w- -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded- bg-gradient-to-br from-primary to-pinky text-xl font-bold">
                    S
                </div>
            </div>

            <h3 className="m-0 text-lg font-semibold">{text}</h3>
            <p className="m-0 text-sm text-muted">Saving Tracker is working...</p>

            <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary animate-bounce-dot"></span>
                <span className="h-2 w-2 rounded-full bg-pinky animate-bounce-dot [animation-delay:0.2s]"></span>
                <span className="h-2 w-2 rounded-full bg-primary animate-bounce-dot [animation-delay:0.4s]"></span>
            </div>
        </div>
    );
}

export default LoadingOverlay;