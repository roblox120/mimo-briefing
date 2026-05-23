import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Toaster } from "react-hot-toast";
export default function App({ Component, pageProps }: AppProps) {
  return (<><Toaster position="top-right" toastOptions={{ style: { background: "#050f18", color: "#7dd3fc", border: "1px solid #0c4a6e" } }} /><Component {...pageProps} /></>);
}
