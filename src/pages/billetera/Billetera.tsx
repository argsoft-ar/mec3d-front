import { Link } from "react-router-dom";
import { CheckCircle, Clock, Lock } from "lucide-react";
import Layout from "../../components/Layout/Layout";
import Header from "../../components/Header/Header";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import StatGroup from "../../components/StatGroup/StatGroup";
import DataTable from "../../components/DataTable/DataTable";
import type { ColumnDef } from "../../components/DataTable/DataTable.types";
import FilterPanel from "../../components/Filter/FilterPanel";
import type { FilterField } from "../../components/Filter/FilterPanel.types";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Stack from "../../components/Stack/Stack";
import Text from "../../components/Text/Text";
import Tag from "../../components/Tag/Tag";
import PageLoader from "../../components/PageLoader/PageLoader";
import Button from "../../components/Button/Button";
import { useBilletera } from "../../hooks/useBilletera";
import {
  enRetencionHasta,
  estadoMovimientoVisual,
  tipoMovimientoLabel,
} from "../../utils/estado.util";
import { formatCentavos, formatDateTime } from "../../utils/format.util";
import type {
  EstadoMovimiento,
  EstadoMovimientoFiltro,
  MovimientoBilletera,
  TipoMovimiento,
} from "../../interfaces";
import type { SelectOption } from "../../types";

const BREADCRUMB_ITEMS = [
  { label: "Inicio", path: "/" },
  { label: "Mi Cuenta", path: "/account" },
  { label: "Billetera" },
];

const ESTADOS_FILTRO: EstadoMovimientoFiltro[] = [
  "retenido",
  "pendiente_payout",
  "pagado",
];

const FILTRO_OPTIONS: SelectOption[] = ESTADOS_FILTRO.map((estado) => ({
  value: estado,
  label: estadoMovimientoVisual(estado).label,
}));

const COLUMNS: ColumnDef<MovimientoBilletera>[] = [
  {
    key: "tipo",
    header: "Tipo",
    renderCell: (value) => tipoMovimientoLabel(value as TipoMovimiento),
  },
  {
    key: "estado",
    header: "Estado",
    width: 170,
    renderCell: (value) => {
      const visual = estadoMovimientoVisual(value as EstadoMovimiento);
      return (
        <Tag label={visual.label} variant={visual.variant} size="sm" />
      );
    },
  },
  {
    key: "montoCentavos",
    header: "Monto",
    width: 150,
    align: "right",
    renderCell: (value) => formatCentavos(Number(value)),
  },
  {
    key: "creadoEn",
    header: "Fecha",
    width: 160,
    renderCell: (value) => formatDateTime(String(value)),
  },
  {
    key: "liberableDesde",
    header: "Disponible desde",
    width: 240,
    renderCell: (value) => {
      if (typeof value !== "string") return "—";
      if (enRetencionHasta(value)) {
        return (
          <Text tone="warning" weight="semibold">
            En retención hasta {formatDateTime(value)}
          </Text>
        );
      }
      return formatDateTime(value);
    },
  },
];

function Billetera() {
  const {
    data,
    error,
    loading,
    page,
    limit,
    estado,
    setPage,
    setLimit,
    setEstado,
    reload,
  } = useBilletera();

  const resumen = data?.resumen;

  const filterFields: FilterField[] = [
    {
      kind: "select",
      id: "billetera-estado",
      label: "Estado",
      value: estado,
      options: FILTRO_OPTIONS,
      onChange: (value) =>
        setEstado(ESTADOS_FILTRO.find((s) => s === value) ?? ""),
    },
  ];

  function renderContent() {
    if (!data) {
      if (error) {
        return (
          <InlineAlert
            variant="danger"
            actions={
              <Button title="Reintentar" variant="outline" onClick={reload} />
            }
          >
            {error}
          </InlineAlert>
        );
      }
      return <PageLoader label="Cargando billetera..." />;
    }

    return (
      <>
        {resumen && (
          <StatGroup
            items={[
              {
                key: "retenido",
                label: "Retenido",
                value: formatCentavos(resumen.retenidoCentavos),
                caption: "A la espera de la entrega",
                icon: <Lock size={20} strokeWidth={1.5} />,
              },
              {
                key: "pendiente",
                label: "Pendiente de cobro",
                value: formatCentavos(resumen.pendientePayoutCentavos),
                caption: "Liberado, se transferirá a tu cuenta",
                icon: <Clock size={20} strokeWidth={1.5} />,
              },
              {
                key: "pagado",
                label: "Pagado",
                value: formatCentavos(resumen.pagadoCentavos),
                caption: "Ya transferido",
                icon: <CheckCircle size={20} strokeWidth={1.5} />,
              },
            ]}
          />
        )}

        {resumen && !resumen.cuentaMercadopagoConfigurada && (
          <InlineAlert variant="warning">
            Todavía no configuraste tu cuenta de Mercado Pago, necesaria para
            cobrar. <Link to="/account">Configurala en Mi Cuenta</Link>.
          </InlineAlert>
        )}

        {resumen?.cuentaMercadopagoEnCooldown && (
          <InlineAlert
            variant="warning"
            icon={<Clock size={18} strokeWidth={1.75} />}
          >
            Tu cuenta fue actualizada; los cobros se habilitan el{" "}
            {formatDateTime(resumen.cuentaMercadopagoHabilitadaDesde)}.
          </InlineAlert>
        )}

        <Text as="p">
          Comisiones: la plataforma retiene el 10% de cada venta. Si el diseño
          se fabrica, el diseñador recibe el 3% de la ganancia del fabricante.
        </Text>

        <FilterPanel layout="bar" fields={filterFields} />

        {error && (
          <Text as="p" tone="danger" role="alert">
            {error}
          </Text>
        )}

        <DataTable
          columns={COLUMNS}
          rows={data.data}
          loading={loading}
          pagination
          emptyMessage="Todavía no tenés movimientos."
          serverPagination={{
            page,
            rowsPerPage: limit,
            total: data.meta.total,
            onPageChange: setPage,
            onRowsPerPageChange: setLimit,
          }}
        />
      </>
    );
  }

  return (
    <Layout>
      <Breadcrumb items={BREADCRUMB_ITEMS} />
      <Header
        title="Mi"
        accentText="Billetera"
        subtitle="Seguí tus cobros, retenciones y pagos."
      />
      <Stack gap="md">{renderContent()}</Stack>
    </Layout>
  );
}

export default Billetera;
