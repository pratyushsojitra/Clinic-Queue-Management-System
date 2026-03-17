import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "ClinicQ - Queue Management",
  description: "Clinic queue management system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Toaster position="top-right" toastOptions={{
          duration: 3000,
          style: { background: "#018786", color: "#fff", borderRadius: "12px", fontSize: "14px", fontWeight: "500" },
        }} />
        {children}
      </body>
    </html>
  );
}
