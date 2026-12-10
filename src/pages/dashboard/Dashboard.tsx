import { useState, useEffect, type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  PencilRuler,
  Package,
  Star,
  Eye,
  Pencil,
  Trash2,
  Hammer,
  FileSearch,
  MessageSquare,
} from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
  FilterableField,
} from "../../components/DataTable/DataTable.types";
import EmptyState from "../../components/EmptyState/EmptyState";
import Grid from "../../components/Grid/Grid";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Stat from "../../components/StatGroup/Stat";
import Stack from "../../components/Stack/Stack";
import StatGroup from "../../components/StatGroup/StatGroup";
import type { StatItem } from "../../components/StatGroup/StatGroup.types";
import Tag from "../../components/Tag/Tag";
import TagList from "../../components/Tag/TagList";
import Text from "../../components/Text/Text";
import type {
  PageFetcher,
  Product,
  PerfilCompleto,
  RolUsuario,
  SolicitudCerrada,
} from "../../interfaces";
import { productService } from "../../services/product.service";
import { usuarioService } from "../../services/usuario.service";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import ToastContainer from "../../components/Toast/ToastContainer";
import { useToast } from "../../hooks/useToast";
import { useSession } from "../../hooks/useSession";
import { useSolicitudesCerradas } from "../../hooks/useSolicitudesCerradas";
import PageLoader from "../../components/PageLoader/PageLoader";
import { estadoOrdenVisual } from "../../utils/estado.util";
import { displayNameFromEmail } from "../../utils/designer.util";
import { formatDateTime, formatPrice } from "../../utils/format.util";
import FabricanteSection from "./FabricanteSection";

const STAT_ICON_PROPS = { size: 20, strokeWidth: 1.5 };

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
        <TagList
          items={value as string[]}
          max={3}
          size="sm"
          ariaLabel="Materiales"
        />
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

function buildActivityStats(
  totalProducts: number,
  avgRating: number,
  totalReviews: number,
): StatItem[] {
  return [
    {
      key: "designs",
      label: "Mis Diseños",
      value: String(totalProducts),
      caption: "diseños publicados",
      icon: <PencilRuler {...STAT_ICON_PROPS} />,
    },
    {
      key: "reputation",
      label: "Mi Reputación",
      value: avgRating.toFixed(1),
      caption: `sobre 5.0 (${totalReviews} reseñas)`,
      icon: <Star {...STAT_ICON_PROPS} />,
    },
  ];
}

interface SolicitudCerradaRowProps {
  readonly solicitud: SolicitudCerrada;
  readonly onVerChat?: () => void;
  readonly onVerDiseno: () => void;
}

/** Fila compacta de una solicitud cerrada: mapeo de dominio sobre `Card` (media al inicio). */
function SolicitudCerradaRow({
  solicitud,
  onVerChat,
  onVerDiseno,
}: SolicitudCerradaRowProps) {
  const estado = estadoOrdenVisual(solicitud.estado);
  const fecha = solicitud.fechaCierre ?? solicitud.actualizadoEn;
  return (
    <Card
      as="article"
      variant="outlined"
      size="sm"
      disableHover
      headingLevel={4}
      media={
        solicitud.disenoImagenUrl ? (
          <img src={solicitud.disenoImagenUrl} alt="" loading="lazy" />
        ) : (
          <Package size={20} strokeWidth={1.5} aria-hidden="true" />
        )
      }
      mediaPosition="start"
      mediaSize="sm"
      title={solicitud.disenoTitulo}
      titleLines={1}
      subtitle={
        solicitud.compradorUsername
          ? `Comprador: @${solicitud.compradorUsername}`
          : undefined
      }
      meta={
        <>
          <Tag label={estado.label} variant={estado.variant} size="sm" />
          {solicitud.precioAcordado !== null &&
            solicitud.precioAcordado !== undefined && (
              <Text tone="primary" weight="semibold">
                {formatPrice(solicitud.precioAcordado)}
              </Text>
            )}
          {fecha && (
            <Text as="time" size="xs" tone="muted" dateTime={fecha}>
              {formatDateTime(fecha)}
            </Text>
          )}
        </>
      }
      actions={
        <ButtonGroup gap="sm">
          {onVerChat && (
            <Button
              title="Chat"
              variant="ghost"
              size="sm"
              icon={<MessageSquare size={14} strokeWidth={2} />}
              onClick={onVerChat}
            />
          )}
          <Button
            title="Ver diseño"
            variant="outline"
            size="sm"
            icon={<FileSearch size={14} strokeWidth={2} />}
            onClick={onVerDiseno}
          />
        </ButtonGroup>
      }
    />
  );
}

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
  const displayName = userEmail ? displayNameFromEmail(userEmail) : "Usuario";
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

  let solicitudesCerradasContent: ReactNode;
  if (solicitudesCerradas.loading)
    solicitudesCerradasContent = <PageLoader label="Cargando solicitudes..." />;
  else if (solicitudesCerradas.error)
    solicitudesCerradasContent = (
      <InlineAlert
        variant="danger"
        actions={
          <Button
            title="Reintentar"
            variant="outline"
            size="sm"
            onClick={solicitudesCerradas.refresh}
          />
        }
      >
        {solicitudesCerradas.error}
      </InlineAlert>
    );
  else
    solicitudesCerradasContent = (
      <Stack gap="md">
        <Stat
          value={solicitudesCerradas.total}
          label="solicitudes de fabricación cerradas"
        />
        {solicitudesCerradas.items.length === 0 ? (
          <EmptyState size="sm" title="Todavía no tenés solicitudes cerradas" />
        ) : (
          <Grid as="ul" columns={1} gap="xs">
            {solicitudesCerradas.items.map((s) => {
              const { conversacionId } = s;
              return (
                <SolicitudCerradaRow
                  key={s.id}
                  solicitud={s}
                  onVerChat={
                    conversacionId
                      ? () =>
                          navigate(
                            `/chat/${encodeURIComponent(conversacionId)}`,
                          )
                      : undefined
                  }
                  onVerDiseno={() =>
                    navigate(
                      `/fabricacion/ordenes/${encodeURIComponent(s.id)}/diseno`,
                    )
                  }
                />
              );
            })}
          </Grid>
        )}
      </Stack>
    );

  return (
    <Layout gap="lg">
      <Header
        title={`Bienvenido, ${displayName}`}
        subtitle="Aquí está el resumen de tu actividad"
        actionsPlacement="end"
        actions={
          <>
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
          </>
        }
      />

      <StatGroup
        items={buildActivityStats(totalProducts, avgRating, totalReviews)}
      />

      {esFabricante && (
        <Card
          as="section"
          icon={<Hammer {...STAT_ICON_PROPS} />}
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

      <Card as="section" variant="section" headingLevel={2} title="Mis Diseños">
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
              <ButtonGroup align="center">
                <Button
                  title="Reintentar"
                  variant="outline"
                  size="sm"
                  onClick={retryProducts}
                />
              </ButtonGroup>
            )}
          </>
        )}
      </Card>

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Fabricante"
        text="Configurá tus materiales y tecnologías para ofrecer tus servicios de producción, con esto podrás recibir pedidos de manera más eficiente y mejorar tu reputación como fabricante."
      >
        {profile?.rolPrincipal === "fabricante" && (
          <InlineAlert variant="info" title="¡Atención!" live="off">
            Te encuentras registrado como fabricante, aparecerás disponible para
            recibir pedidos, asegurate de contar con stock de materiales siempre
            para mantener tu reputación.
          </InlineAlert>
        )}
        {profile && (
          <FabricanteSection
            profile={profile}
            onRolChange={handleRolChange}
            addToast={addToast}
          />
        )}
      </Card>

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
