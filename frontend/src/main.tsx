import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import App from "./pages/App";
import Dashboard from "./pages/Dashboard";
import Centers from "./pages/Centers";
import Items from "./pages/Items";
import Users from "./pages/Users";
import Login from "./pages/Login";
import Register from "./pages/Register";
import "./styles.css";

const router = createBrowserRouter([
  { path: "/login", element: <Login/> },
  { path: "/register", element: <Register/> },
  // rotas protegidas dentro do layout App
  { path: "/", element: <App />, children: [
    { index: true, element: <Dashboard/> },
    { path: "centros", element: <Centers/> },
    { path: "lancamentos", element: <Items/> },
    { path: "usuarios", element: <Users/> },
  ]},
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Toaster richColors position="top-right"/>
    <RouterProvider router={router}/>
  </React.StrictMode>
);
