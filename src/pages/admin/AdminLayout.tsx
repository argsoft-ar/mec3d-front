import { Suspense, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Layout from "../../components/Layout/Layout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Header from "../../components/Header/Header";
import NavTabs from "../../components/NavTabs/NavTabs";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Button from "../../components/Button/Button";
import PageLoader from "../../components/PageLoader/PageLoader";
import { useAdminResumen } from "../../hooks/useAdminResumen";
import type { AdminShellContext } from "../../interfaces";
import { buildAdminTabs, resolverSeccion } from "./admin-secciones";

/**
 * Layout compartido de /admin/*: breadcrumb, encabezado, pestañas y la subsección activa.
 * Se carga con React.lazy (desde App) para que el código del panel no viaje en el bundle
 * de usuarios no-admin; cada subsección también es lazy y se suspende acá.
 */
function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Se relee al cambiar de subsección: mantiene al día los contadores de las pestañas.
  const resumen = useAdminResumen(pathname);
  const seccion = resolverSeccion(pathname);
  const tabs = useMemo(() => buildAdminTabs(resumen.data), [resumen.data]);

  const context = useMemo<AdminShellContext>(
    () => ({
      resumen: resumen.data,
      resumenLoading: resumen.loading,
      resumenError: resumen.error,
      recargarResumen: resumen.reload,
    }),
    [resumen.data, resumen.loading, resumen.error, resumen.reload],
  );

  return (
    <Layout gap="lg">
      <Breadcrumb items={seccion.breadcrumb} />
      <Header
        title={seccion.title}
        accentText={seccion.accentText}
        subtitle={seccion.subtitle}
      />
      {resumen.forbidden ? (
        <InlineAlert
          variant="danger"
          title="Sin permisos de administrador"
          actions={
            <Button
              title="Ir al inicio"
              variant="outline"
              onClick={() => navigate("/", { replace: true })}
            />
          }
        >
          Tu cuenta ya no tiene acceso al panel de administración.
        </InlineAlert>
      ) : (
        <>
          <NavTabs ariaLabel="Secciones de administración" items={tabs} />
          <Suspense fallback={<PageLoader label="Cargando sección..." />}>
            <Outlet context={context} />
          </Suspense>
        </>
      )}
    </Layout>
  );
}

export default AdminLayout;
