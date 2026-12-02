import { useState, useEffect, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  PencilRuler,
  Package,
  Star,
  Eye,
  Pencil,
  Trash2,
  Info,
  Hammer,
} from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
  FilterableField,
} from "../../components/DataTable/DataTable.types";
import type {
  PageFetcher,
  Product,
  PerfilCompleto,
  RolUsuario,
} from "../../interfaces";
import { productService } from "../../services/product.service";
import { usuarioService } from "../../services/usuario.service";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import FabricanteSection from "../../components/FabricanteSection/FabricanteSection";
import MaterialTagList from "../../components/MaterialTag/MaterialTagList";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import ToastContainer from "../../components/Toast/ToastContainer";
import { useToast } from "../../hooks/useToast";
import { useSession } from "../../hooks/useSession";
import { useSolicitudesCerradas } from "../../hooks/useSolicitudesCerradas";
import PageLoader from "../../components/PageLoader/PageLoader";
import SolicitudCerradaItem from "../../components/SolicitudCerradaItem/SolicitudCerradaItem";
import { estadoOrdenVisual } from "../../utils/estado.util";
import "./Dashboard.css";

const PRODUCT_COLUMNS: ColumnDef<Product>[] = [
  { key: "title", header: "Título", sortable: true },
  { key: "format", header: "Formato", width: 90, align: "center" },
  {
    key: "tecnologia",
    header: "Tecnología",
    width: 130,
    renderCell: (value) => (typeof value === "string" && value ? value : "—"),
  },
  {
    key: "materiales",
    header: "Materiales",
    renderCell: (value) =>
      Array.isArray(value) && value.length > 0 ? (
        <MaterialTagList items={value as string[]} max={3} size="sm" />
      ) : (
        "—"
      ),
  },
  {
    key: "price",
    header: "Precio",
    width: 120,
    align: "right",
    sortable: true,
    renderCell: (value) => `$${Number(value).toLocaleString("es-AR")} ARS`,
  },
  {
    key: "rating",
    header: "Rating",
    width: 90,
    align: "center",
    sortable: true,
    renderCell: (value) => `⭐ ${value}`,
  },
  {
    key: "downloads",
    header: "Descargas",
    width: 100,
    align: "center",
    sortable: true,
  },
];

const PRODUCT_FILTERABLE_FIELDS: FilterableField<Product>[] = [
  {
    key: "format",
    label: "Formato",
    options: ["STL", "OBJ", "STEP", "3MF", "PDF", "DWG", "DXF"],
  },
  { key: "tecnologia", label: "Tecnología", options: ["Impresión 3D", "CNC"] },
];

const MIS_DISENOS_PAGE_SIZE = 24;

/** Estable a nivel módulo: no depende de estado del componente. */
const fetchMisDisenos: PageFetcher<Product> = (page, limit, signal) =>
  productService.getMine({ page, limit }, signal);

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    const state = location.state as { successToast?: string } | null;
    if (state?.successToast) {
      addToast(state.successToast, "success");
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [addToast, location.state, navigate, location.pathname]);

  const { user: sessionUser, rol: sessionRol } = useSession();
  const userEmail = sessionUser?.email ?? "";
  const displayName = userEmail
    ? userEmail.split("@")[0].charAt(0).toUpperCase() +
      userEmail.split("@")[0].slice(1)
    : "Usuario";
  const [profile, setProfile] = useState<PerfilCompleto | null>(null);
  const {
    items: products,
    total: totalProducts,
    loading: loadingProducts,
    hasMore: hasMoreProducts,
    error: productsError,
    retry: retryProducts,
    removeItem: removeProduct,
    sentinelRef: productsSentinelRef,
  } = useInfiniteList<Product>({
    fetcher: fetchMisDisenos,
    limit: MIS_DISENOS_PAGE_SIZE,
    resetKey: "mis-disenos",
    errorMessage: "No se pudieron cargar tus diseños",
  });
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const esFabricante = (profile?.rolPrincipal ?? sessionRol) === "fabricante";
  const solicitudesCerradas = useSolicitudesCerradas({
    enabled: esFabricante,
    limit: 5,
  });

  useEffect(() => {
    usuarioService
      .getMyProfile()
      .then(setProfile)
      .catch(() => {});
  }, []);

  // Rating y reseñas se calculan sobre los diseños ya cargados (el backend no expone agregados).
  const totalReviews = products.reduce((sum, p) => sum + p.reviewCount, 0);
  const avgRating =
    products.length > 0
      ? products.reduce((sum, p) => sum + p.rating, 0) / products.length
      : 0;

  const handleRolChange = (newRol: RolUsuario) =>
    setProfile((prev) => (prev ? { ...prev, rolPrincipal: newRol } : prev));

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const { id, title } = deleteTarget;
    productService
      .remove(id)
      .then(() => {
        removeProduct(id);
        addToast(`"${title}" eliminado correctamente`, "success");
        setDeleteTarget(null);
      })
      .catch(() => {
        addToast("Error al eliminar el diseño", "error");
      })
      .finally(() => setDeleting(false));
  };

  const productActions: TableAction<Product>[] = [
    {
      label: "Ver detalle",
      icon: <Eye size={16} strokeWidth={1.5} />,
      color: "info",
      onClick: (row) => navigate(`/product/${row.id}`),
    },
    {
      label: "Editar",
      icon: <Pencil size={16} strokeWidth={1.5} />,
      color: "primary",
      onClick: (row) => navigate(`/dashboard/products/${row.id}/edit`),
    },
    {
      label: "Eliminar",
      icon: <Trash2 size={16} strokeWidth={1.5} />,
      color: "error",
      onClick: (row) => setDeleteTarget(row),
    },
  ];

  const renderSolicitudesList = () =>
    solicitudesCerradas.items.length === 0 ? (
      <p className="dashboard__solicitudes-empty">
        Todavía no tenés solicitudes cerradas
      </p>
    ) : (
      <ul className="dashboard__solicitudes-list">
        {solicitudesCerradas.items.map((s) => {
          const estado = estadoOrdenVisual(s.estado);
          const { conversacionId } = s;
          return (
            <li key={s.id}>
              <SolicitudCerradaItem
                titulo={s.disenoTitulo}
                imagenUrl={s.disenoImagenUrl}
                compradorUsername={s.compradorUsername}
                estadoLabel={estado.label}
                estadoVariant={estado.variant}
                precio={s.precioAcordado}
                fecha={s.fechaCierre ?? s.actualizadoEn}
                onVerChat={
                  conversacionId
                    ? () =>
                        navigate(`/chat/${encodeURIComponent(conversacionId)}`)
                    : undefined
                }
                onVerDiseno={() =>
                  navigate(
                    `/fabricacion/ordenes/${encodeURIComponent(s.id)}/diseno`,
                  )
                }
              />
            </li>
          );
        })}
      </ul>
    );

  let solicitudesCerradasContent: ReactNode;
  if (solicitudesCerradas.loading)
    solicitudesCerradasContent = (
      <PageLoader label="Cargando solicitudes..." />
    );
  else if (solicitudesCerradas.error)
    solicitudesCerradasContent = (
      <div className="dashboard__solicitudes-error" role="alert">
        <p>{solicitudesCerradas.error}</p>
        <Button
          title="Reintentar"
          variant="outline"
          size="sm"
          onClick={solicitudesCerradas.refresh}
        />
      </div>
    );
  else
    solicitudesCerradasContent = (
      <>
        <div className="dashboard__stat-value">{solicitudesCerradas.total}</div>
        <p className="dashboard__stat-label">
          solicitudes de fabricación cerradas
        </p>
        {renderSolicitudesList()}
      </>
    );

  return (
    <Layout>
      <div className="dashboard">
        <header className="dashboard__header">
          <div>
            <h1 className="dashboard__title">Bienvenido, {displayName}</h1>
            <p className="dashboard__subtitle">
              Aquí está el resumen de tu actividad
            </p>
          </div>
          <div className="dashboard__header-actions">
            {esFabricante && (
              <Button
                title="Mis solicitudes de fabricación"
                variant="outline"
                size="md"
                icon={<Hammer size={16} strokeWidth={1.5} />}
                onClick={() => navigate("/fabricacion/mis-solicitudes")}
              />
            )}
            <Button
              title="Nuevo diseño"
              variant="primary"
              size="md"
              icon={<Package size={16} strokeWidth={1.5} />}
              onClick={() => navigate("/dashboard/products/new")}
            />
          </div>
        </header>

        <div className="dashboard__stats">
          <Card
            key="designs"
            icon={<PencilRuler size={20} strokeWidth={1.5} />}
            title="Mis Diseños"
            variant="default"
          >
            <div className="dashboard__stat-value">{totalProducts}</div>
            <p className="dashboard__stat-label">diseños publicados</p>
          </Card>
          <Card
            key="reputation"
            icon={<Star size={20} strokeWidth={1.5} />}
            title="Mi Reputación"
            variant="default"
          >
            <div className="dashboard__stat-value">{avgRating.toFixed(1)}</div>
            <p className="dashboard__stat-label">
              sobre 5.0 ({totalReviews} reseñas)
            </p>
          </Card>
          {esFabricante && (
            <Card
              key="solicitudes-cerradas"
              className="dashboard__stat-card--wide"
              icon={<Hammer size={20} strokeWidth={1.5} />}
              title="Solicitudes cerradas"
              variant="default"
              disableHover
              footer={
                <Button
                  title="Ver todas"
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/fabricacion/mis-solicitudes")}
                />
              }
            >
              {solicitudesCerradasContent}
            </Card>
          )}
        </div>

        <section className="dashboard__designs">
          <h2 className="dashboard__section-title">Mis Diseños</h2>
          {loadingProducts ? (
            <PageLoader label="Cargando diseños..." />
          ) : (
            <>
              {/* Scroll infinito: la tabla muestra todo lo cargado (búsqueda/orden sobre eso). */}
              <DataTable<Product>
                columns={PRODUCT_COLUMNS}
                rows={products}
                actions={productActions}
                emptyMessage={productsError ?? "No tenés diseños publicados aún"}
                searchable
                filterableFields={PRODUCT_FILTERABLE_FIELDS}
              />
              {hasMoreProducts && (
                <PageLoader
                  ref={productsSentinelRef}
                  label="Cargando más diseños..."
                />
              )}
              {productsError && (
                <Button
                  title="Reintentar"
                  variant="outline"
                  size="sm"
                  className="dashboard__designs-retry"
                  onClick={retryProducts}
                />
              )}
            </>
          )}
        </section>

        <section className="dashboard__fabricante">
          <header className="dashboard__header">
            <div>
              <h1 className="dashboard__title">Fabricante</h1>
              <p className="dashboard__subtitle">
                Configurá tus materiales y tecnologías para ofrecer tus
                servicios de producción, con esto podrás recibir pedidos de
                manera más eficiente y mejorar tu reputación como fabricante.
              </p>
            </div>
          </header>
          {profile?.rolPrincipal === "fabricante" && (
            <Card
              className="dashboard__fabricante-banner"
              title="¡Atención!"
              icon={<Info size={20} strokeWidth={1.5} />}
              text="Te encuentras registrado como fabricante, aparecerás disponible para recibir pedidos, asegurate de contar con stock de materiales siempre para mantener tu reputación."
              variant="bordered"
              disableHover
            />
          )}
          {profile && (
            <FabricanteSection
              profile={profile}
              onRolChange={handleRolChange}
              addToast={addToast}
            />
          )}
        </section>
      </div>
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Eliminar diseño"
        message={`¿Estás seguro que querés eliminar "${deleteTarget?.title}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        variant="danger"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default Dashboard;
