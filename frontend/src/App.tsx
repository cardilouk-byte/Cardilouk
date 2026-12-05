import { Route, Routes } from "react-router-dom";
import PublicSite from "./pages/PublicSite";
import AdminDashboard from "./pages/AdminDashboard";
import AdminHome from "./pages/AdminHome";
import PageManager from "./pages/PageManager";
import PageEditor from "./pages/PageEditor";
import ThemeStudio from "./pages/ThemeStudio";
import Commissions from "./pages/Commissions";
import Marketplace from "./pages/Marketplace";
import Wallet from "./pages/Wallet";
import Payouts from "./pages/Payouts";
import Subscriptions from "./pages/Subscriptions";
import NotificationCenter from "./pages/NotificationCenter";
import Login from "./pages/Login";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<AdminDashboard />}>
        <Route index element={<AdminHome />} />
        <Route path="pages" element={<PageManager />} />
        <Route path="pages/:slug" element={<PageEditor />} />
        <Route path="theme" element={<ThemeStudio />} />
        <Route path="commissions" element={<Commissions />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="payouts" element={<Payouts />} />
        <Route path="subscriptions" element={<Subscriptions />} />
        <Route path="notifications" element={<NotificationCenter />} />
      </Route>
    </Routes>
  );
}
