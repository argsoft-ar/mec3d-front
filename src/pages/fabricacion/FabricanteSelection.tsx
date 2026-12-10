import { useState, useEffect, useRef } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Header from "../../components/Header/Header";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import Tag from "../../components/Tag/Tag";
import ToastContainer from "../../components/Toast/ToastContainer";
import PageLoader from "../../components/PageLoader/PageLoader";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import EmptyState from "../../components/EmptyState/EmptyState";
import FilterPanel from "../../components/Filter/FilterPanel";
import Grid from "../../components/Grid/Grid";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Stack from "../../components/Stack/Stack";
import TagList from "../../components/Tag/TagList";
import Text from "../../components/Text/Text";
import { useToast } from "../../hooks/useToast";
import { ordenFabricacionService } from "../../services/orden-fabricacion.service";
import { productService } from "../../services/product.service";
import { georefService } from "../../services/georef.service";
import { getProvinciaPrefix, getPartidoPrefix } from "../../utils/zona.util";
import { esPlanoTecnico } from "../../utils/product.util";
import type { FabricanteSugerido, ZonaFiltro } from "../../interfaces";
import {
  EMPTY_ZONA_FILTRO,
  hasZonaFiltro,
  useZonaFilterFields,
} from "./useZonaFilterFields";

interface LocationState {
  compraId?: string;
  material?: string | null;
}

const ZONA_FILTER_DEBOUNCE_MS = 300;

async function resolveZonaLabel(zonaId: number): Promise<string> {
  const fallback = `Zona ${zonaId}`;
  try {
    const provinciaPrefix = getProvinciaPrefix(zonaId);
    if (!provinciaPrefix) return fallback;

    const provinciasRes = await georefService.getProvincias();
    const provincia = provinciasRes.data?.find((p) => p.id === provinciaPrefix);
    if (!provincia) return fallback;

    const partidoPrefix = getPartidoPrefix(zonaId);
    if (!partidoPrefix) return provincia.nombre;

    const departamentosRes =
      await georefService.getDepartamentos(provinciaPrefix);
    const departamento = departamentosRes.data?.find(
      (d) => d.id === partidoPrefix,
    );
    if (!departamento) return provincia.nombre;

    return `${departamento.nombre}, ${provincia.nombre}`;
  } catch {
    return fallback;
  }
}

function FabricanteSelection() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { toasts, addToast, removeToast } = useToast();
  const compraId = (location.state as LocationState | null)?.compraId;
  const material =
    (location.state as LocationState | null)?.material ?? undefined;

  const [fabricantes, setFabricantes] = useState<FabricanteSugerido[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [zonaLabels, setZonaLabels] = useState<Map<number, string>>(new Map());
  const resolvedZonasRef = useRef<Set<number>>(new Set());
  const [esPlano, setEsPlano] = useState(false);
  const [zonaFilter, setZonaFilter] = useState<ZonaFiltro>(EMPTY_ZONA_FILTRO);
  const [appliedZonaFilter, setAppliedZonaFilter] =
    useState<ZonaFiltro>(EMPTY_ZONA_FILTRO);
  const zona = useZonaFilterFields(zonaFilter, setZonaFilter, submitting);

  // Los planos no se fabrican: si el diseño lo es, se vuelve al detalle.
  useEffect(() => {
    if (!id) return;
    productService
      .getById(id)
      .then((product) => setEsPlano(esPlanoTecnico(product.categoria)))
      .catch(() => setEsPlano(false));
  }, [id]);

  useEffect(() => {
    if (zonaFilter === appliedZonaFilter) return;
    const timeout = setTimeout(() => {
      setLoading(true);
      setAppliedZonaFilter(zonaFilter);
    }, ZONA_FILTER_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [zonaFilter, appliedZonaFilter]);

  useEffect(() => {
    if (!id || !compraId) return;
    // Abortar descarta respuestas de filtros ya reemplazados.
    const controller = new AbortController();
    ordenFabricacionService
      .fabricantesSugeridos(
        { disenoId: id, compraId, material, ...appliedZonaFilter },
        controller.signal,
      )
      .then((data) => {
        if (!controller.signal.aborted) setFabricantes(data);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          addToast("No se pudieron cargar los fabricantes", "error");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, compraId, material, appliedZonaFilter, addToast]);

  useEffect(() => {
    const uniqueZonaIds = Array.from(
      new Set(
        fabricantes
          .map((f) => f.zonaId)
          .filter((zonaId): zonaId is number => zonaId !== null),
      ),
    ).filter((zonaId) => !resolvedZonasRef.current.has(zonaId));

    uniqueZonaIds.forEach((zonaId) => {
      resolvedZonasRef.current.add(zonaId);
      void resolveZonaLabel(zonaId).then((label) => {
        setZonaLabels((prev) => new Map(prev).set(zonaId, label));
      });
    });
  }, [fabricantes]);

  function toggle(fabricanteId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(fabricanteId)) next.delete(fabricanteId);
      else next.add(fabricanteId);
      return next;
    });
  }

  async function handleSubmit() {
    if (!compraId || selected.size === 0) return;
    setSubmitting(true);
    try {
      const res = await ordenFabricacionService.crear(
        compraId,
        Array.from(selected),
      );
      const ordenes = res.data ?? [];
      const primera = ordenes[0];
      if (primera) {
        navigate(`/chat/${primera.conversacionId}`, {
          state: { ordenFabricacionId: primera.id },
        });
      } else {
        navigate("/fabricacion/mis-solicitudes", {
          state: { ordenes },
        });
      }
    } catch {
      addToast("No se pudieron solicitar las cotizaciones", "error");
    } finally {
      setSubmitting(false);
    }
  }

  const breadcrumbItems = [
    { label: "Inicio", path: "/" },
    { label: "Explorar", path: "/explore" },
    { label: "Elegir fabricante" },
  ];

  // Las selecciones se conservan aunque el filtro de zona las oculte.
  const visibleIds = new Set(fabricantes.map((f) => f.id));
  const selectedOutOfList = loading
    ? 0
    : Array.from(selected).filter((s) => !visibleIds.has(s)).length;

  if (esPlano) return <Navigate to={`/product/${id}`} replace />;

  const renderFabricantes = () => {
    if (loading) return <PageLoader />;
    if (fabricantes.length === 0) {
      const emptyMessage = hasZonaFiltro(appliedZonaFilter)
        ? "Ningún fabricante coincide con las zonas elegidas. Probá ampliar o limpiar los filtros."
        : "No encontramos fabricantes disponibles para este diseño.";
      return <EmptyState size="sm" title={emptyMessage} />;
    }
    return (
      <Grid minItemWidth="sm" gap="sm">
        {fabricantes.map((f) => {
          const isSelected = selected.has(f.id);
          const title = f.username || f.tagline || "Fabricante";
          const showTagline =
            !!f.username && !!f.tagline && f.tagline !== f.username;
          const zonaLabel =
            f.zonaId !== null
              ? (zonaLabels.get(f.zonaId) ?? `Zona ${f.zonaId}`)
              : null;
          return (
            <Card
              key={f.id}
              variant="contact"
              size="sm"
              selected={isSelected}
              title={title}
              subtitle={showTagline ? f.tagline : undefined}
              onClick={() => toggle(f.id)}
              footer={
                <>
                  <Text tone="muted" icon={<Star size={14} strokeWidth={2} />}>
                    {f.puntuacion.toFixed(1)}
                  </Text>
                  {zonaLabel !== null && (
                    <Text
                      tone="muted"
                      icon={<MapPin size={14} strokeWidth={2} />}
                    >
                      {zonaLabel}
                    </Text>
                  )}
                </>
              }
            />
          );
        })}
      </Grid>
    );
  };

  if (!compraId) {
    return (
      <Layout gap="md">
        <Breadcrumb items={breadcrumbItems} />
        <EmptyState
          size="sm"
          title="No se encontró la compra asociada. Volvé a iniciar la compra desde el producto."
          actions={
            <Button
              title="Volver al producto"
              variant="primary"
              onClick={() => navigate(`/product/${id}/purchase`)}
            />
          }
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <Breadcrumb items={breadcrumbItems} />
      <Header
        title="Elegí"
        accentText="fabricantes"
        subtitle="Seleccioná uno o más fabricantes para pedir presupuesto."
      />

      <Stack gap="md">
        {material && (
          <Stack direction="row" gap="xs">
            <Text tone="muted">Material elegido:</Text>
            <Tag label={material} />
          </Stack>
        )}

        <Card
          as="section"
          variant="section"
          headingLevel={2}
          title="Filtrar por zona"
        >
          {zona.chips.length > 0 && (
            <TagList
              items={zona.chips}
              size="sm"
              disabled={submitting}
              ariaLabel="Zonas seleccionadas"
            />
          )}
          <FilterPanel
            fields={zona.fields}
            onReset={zona.clear}
            labels={{ heading: "Filtrar por zona" }}
          />
          <Text size="xs" tone="muted">
            Departamentos y localidades son opcionales para acotar la búsqueda.
          </Text>
          {zona.error && (
            <InlineAlert variant="danger" size="small">
              {zona.error}
            </InlineAlert>
          )}
        </Card>

        {selected.size > 0 && (
          <Text as="p" weight="medium" role="status">
            {selected.size === 1
              ? "1 fabricante seleccionado"
              : `${selected.size} fabricantes seleccionados`}
            {selectedOutOfList > 0 &&
              ` (${selectedOutOfList} fuera de los filtros actuales)`}
          </Text>
        )}

        {renderFabricantes()}

        <ButtonGroup align="end">
          <Button
            title={`Solicitar cotización (${selected.size})`}
            variant="primary"
            disabled={selected.size === 0}
            loading={submitting}
            onClick={handleSubmit}
          />
        </ButtonGroup>
      </Stack>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default FabricanteSelection;
