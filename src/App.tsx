import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import {
  Home as HomeIcon,
  Compass,
  LayoutDashboard,
  User,
  ShoppingBag,
  MessageSquare,
  Hammer,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import Navbar from "./components/Navbar/Navbar";
import ProtectedRoute from "./auth/ProtectedRoute";
import AdminRoute from "./auth/AdminRoute";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Home from "./pages/home/Home";
import Dashboard from "./pages/dashboard/Dashboard";
import Account from "./pages/account/Account";
import DetailProduct from "./pages/products/DetailProduct";
import ProductPreview3D from "./pages/products/ProductPreview3D";
import ProductFormPage from "./pages/products/ProductFormPage";
import ProductsPage from "./pages/products/ProductsPage";
import PurchaseDecision from "./pages/products/PurchaseDecision";
import FabricanteSelection from "./pages/fabricacion/FabricanteSelection";
import MisSolicitudesFabricacion from "./pages/fabricacion/MisSolicitudesFabricacion";
import DisenoEspecificaciones from "./pages/fabricacion/DisenoEspecificaciones";
import PurchasesPage from "./pages/account/PurchasesPage";
import PagoResultado from "./pages/pago/PagoResultado";
import Billetera from "./pages/billetera/Billetera";
import ChatPage from "./pages/chat/ChatPage";
import Profile from "./pages/profile/Profile";
import PageLoader from "./components/PageLoader/PageLoader";
import NotificacionesProvider from "./context/NotificacionesProvider";
import { useSession } from "./hooks/useSession";
import { useNotificaciones } from "./hooks/useNotificaciones";
import { puedeVerAdmin } from "./utils/admin-access.util";
import type { NavLink } from "./types";
import "./index.css";

// Panel admin: chunks aparte (React.lazy) para que su código no llegue al bundle de no-admins.
// Las subsecciones se suspenden dentro de AdminLayout (<Suspense> alrededor del <Outlet>).
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminResumenPage = lazy(() => import("./pages/admin/AdminResumenPage"));
const AdminComprasPage = lazy(() => import("./pages/admin/AdminComprasPage"));
const AdminCompraDetallePage = lazy(
  () => import("./pages/admin/AdminCompraDetallePage"),
);
const AdminTransferenciasPage = lazy(
  () => import("./pages/admin/AdminTransferenciasPage"),
);
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));
const AdminRevisionesPage = lazy(
  () => import("./pages/admin/AdminRevisionesPage"),
);
const AdminAdministradoresPage = lazy(
  () => import("./pages/admin/AdminAdministradoresPage"),
);

const PUBLIC_NAV_LINKS: NavLink[] = [
  { label: "Home", path: "/", icon: <HomeIcon size={18} strokeWidth={1.5} /> },
  {
    label: "Explorar",
    path: "/explore",
    icon: <Compass size={18} strokeWidth={1.5} />,
  },
];

const CHAT_PATH = "/chat";

const PRIVATE_NAV_LINKS: NavLink[] = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <LayoutDashboard size={18} strokeWidth={1.5} />,
  },
  {
    label: "Mi Cuenta",
    path: "/account",
    icon: <User size={18} strokeWidth={1.5} />,
  },
  {
    label: "Mis Compras",
    path: "/account/purchases",
    icon: <ShoppingBag size={18} strokeWidth={1.5} />,
  },
  {
    label: "Billetera",
    path: "/billetera",
    icon: <Wallet size={18} strokeWidth={1.5} />,
  },
  {
    label: "Chat",
    path: CHAT_PATH,
    icon: <MessageSquare size={18} strokeWidth={1.5} />,
  },
];

const FABRICANTE_NAV_LINK: NavLink = {
  label: "Mis Solicitudes",
  path: "/fabricacion/mis-solicitudes",
  icon: <Hammer size={18} strokeWidth={1.5} />,
};

const ADMIN_NAV_LINK: NavLink = {
  label: "Admin",
  path: "/admin",
  icon: <ShieldCheck size={18} strokeWidth={1.5} />,
};

const AUTH_ROUTES: ReadonlySet<string> = new Set(["/login", "/register"]);

function ShellContent() {
  const location = useLocation();
  const { isAuthenticated, rol } = useSession();
  const { totalNoLeidos } = useNotificaciones();
  const isAuthRoute = AUTH_ROUTES.has(location.pathname);
  const navLinks = isAuthenticated
    ? [
        ...PUBLIC_NAV_LINKS,
        ...PRIVATE_NAV_LINKS.map((link) =>
          link.path === CHAT_PATH
            ? { ...link, badgeCount: totalNoLeidos }
            : link,
        ),
        ...(rol === "fabricante" ? [FABRICANTE_NAV_LINK] : []),
        ...(puedeVerAdmin() ? [ADMIN_NAV_LINK] : []),
      ]
    : PUBLIC_NAV_LINKS;

  return (
    <>
      {isAuthRoute ? null : (
        <Navbar links={navLinks} isAuthenticated={isAuthenticated} />
      )}
      <main className={isAuthRoute ? undefined : "main--with-sidebar"}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<ProductsPage />} />
          <Route path="/product/:id" element={<DetailProduct />} />
          <Route path="/product/:id/preview" element={<ProductPreview3D />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/account" element={<Account />} />
            <Route
              path="/product/:id/purchase"
              element={<PurchaseDecision />}
            />
            <Route
              path="/product/:id/fabricantes"
              element={<FabricanteSelection />}
            />
            <Route
              path="/fabricacion/mis-solicitudes"
              element={<MisSolicitudesFabricacion />}
            />
            <Route
              path="/fabricacion/ordenes/:ordenId/diseno"
              element={<DisenoEspecificaciones />}
            />
            <Route path="/account/purchases" element={<PurchasesPage />} />
            <Route
              path="/pago/exito"
              element={<PagoResultado variant="exito" />}
            />
            <Route
              path="/pago/error"
              element={<PagoResultado variant="error" />}
            />
            <Route
              path="/pago/pendiente"
              element={<PagoResultado variant="pendiente" />}
            />
            <Route path="/billetera" element={<Billetera />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/chat/:conversacionId" element={<ChatPage />} />
            <Route path="/profile/:designerName" element={<Profile />} />
            <Route element={<AdminRoute />}>
              <Route
                path="/admin"
                element={
                  <Suspense fallback={<PageLoader label="Cargando panel..." />}>
                    <AdminLayout />
                  </Suspense>
                }
              >
                <Route index element={<AdminResumenPage />} />
                <Route path="compras" element={<AdminComprasPage />} />
                <Route path="compras/:id" element={<AdminCompraDetallePage />} />
                <Route
                  path="transferencias"
                  element={<AdminTransferenciasPage />}
                />
                <Route path="disputas" element={<AdminPage />} />
                <Route path="revisiones" element={<AdminRevisionesPage />} />
                <Route
                  path="administradores"
                  element={<AdminAdministradoresPage />}
                />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Route>
            <Route
              path="/dashboard/products/new"
              element={<ProductFormPage />}
            />
            <Route
              path="/dashboard/products/:id/edit"
              element={<ProductFormPage />}
            />
          </Route>
        </Routes>
      </main>
    </>
  );
}

function AppShell() {
  const { isAuthenticated, user } = useSession();

  if (!isAuthenticated) return <ShellContent />;

  // `key` por usuario: un cambio de cuenta remonta el provider y resetea suscripciones y contadores.
  return (
    <NotificacionesProvider key={user?.id ?? "session"}>
      <ShellContent />
    </NotificacionesProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
