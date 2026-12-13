// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.tsx'

// createRoot(document.getElementById('root')!).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )




// import { createRoot } from "react-dom/client";
// import "./index.css";
// import App from "./App.tsx";

// createRoot(document.getElementById("root")!).render(
//   <App />
// );






import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// Logo import
import logo from "./assets/FINAL LOGO FOR BRAND REGISTER-Picsart-BackgroundRemover.png";

// Set favicon
const favicon = document.querySelector(
  'link[rel="icon"]'
) as HTMLLinkElement | null;

if (favicon) {
  favicon.href = logo;
}

createRoot(document.getElementById("root")!).render(
  <App />
);
