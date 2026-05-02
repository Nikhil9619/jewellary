"use client";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  color?: string;
  className?: string;
}

export default function Loader({ size = "md", color = "#D4537E", className = "" }: LoaderProps) {
  const sizes = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div
        className={`${sizes[size]} rounded-full border-t-transparent animate-spin`}
        style={{ borderColor: `${color} transparent transparent transparent`, borderStyle: "solid", borderWidth: size === "sm" ? "2px" : size === "md" ? "3px" : "4px" }}
      />
      <style jsx>{`
        .animate-spin {
          border-right-color: ${color}20;
          border-bottom-color: ${color}20;
          border-left-color: ${color}20;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[9999] flex flex-col items-center justify-center gap-4">
      <Loader size="lg" />
      <p className="text-sm font-medium text-[#2C2C2A] animate-pulse">Kanchan Jewels is loading...</p>
    </div>
  );
}
