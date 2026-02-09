import { createBrowserRouter } from "react-router-dom";
import Home from"./views/Home.tsx";
import LogMonth from "./views/LogMonth.tsx";

export const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/log/:yyyymm", element: <LogMonth /> },
]);
