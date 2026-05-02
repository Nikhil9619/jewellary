"use client";
import { Toaster } from "react-hot-toast";

export default function ToasterProvider() {
  return (
    <Toaster
      position="top-center"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 3000,
        style: {
          background: "#2C2C2A",
          color: "#fff",
          fontSize: "14px",
          borderRadius: "12px",
          padding: "12px 20px",
        },
        success: {
          iconTheme: {
            primary: "#D4537E",
            secondary: "#fff",
          },
        },
      }}
    />
  );
}
