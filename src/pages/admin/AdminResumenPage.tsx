import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Banknote,
  Clock,
  Landmark,
  Percent,
  RefreshCw,
  Scale,
  Send,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import Card from "../../components/Card/Card";
import StatGroup from "../../components/StatGroup/StatGroup";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Button from "../../components/Button/Button";
import PageLoader from "../../components/PageLoader/PageLoader";
import type { StatItem } from "../../components/StatGroup/StatGroup.types";
import { useAdminShell } from "../../hooks/useAdminShell";
import { formatCentavos, formatDateTime } from "../../utils/format.util";
import type { ResumenAdmin } from "../../interfaces";
import { ADMIN_PATHS } from "./admin-secciones";

const ICON_PROPS = { size: 18, strokeWidth: 1.5 } as const;

function statsFinancieros(r: ResumenAdmin): StatItem[] {
  return [
    {
      key: "cobrado",
      label: "Total cobrado",
      value: formatCentavos(r.totalCobradoCentavos),
      caption: `${r.pagosAprobados} pagos aprobados`,
      icon: <Banknote {...ICON_PROPS} />,
    },
    {
      key: "comisiones",
      label: "Comisiones de plataforma",
      value: formatCentavos(r.comisionesPlataformaCentavos),
      caption: "No reembolsadas",
      icon: <Percent {...ICON_PROPS} />,
    },
    {
      key: "retenido",
      label: "Retenido en escrow",
      value: formatCentavos(r.retenidoCentavos),
      icon: <Landmark {...ICON_PROPS} />,
    },
  ];
}

function statsTransferencias(r: ResumenAdmin): StatItem[] {
  return [
    {
      key: "pendiente",
      label: "Pendiente de transferir",
      value: formatCentavos(r.pendientePayoutCentavos),
      caption: "Total adeudado a vendedores",
      icon: <Clock {...ICON_PROPS} />,
    },
    {
      key: "pagable",
      label: "Pagable ahora",
      value: formatCentavos(r.pendientePayoutPagableCentavos),
      caption: "Fuera de retención, con cuenta configurada y sin cooldown",
      icon: <Send {...ICON_PROPS} />,
      badge:
        r.pendientePayoutPagableCentavos > 0
          ? { label: "Listo para pagar", variant: "success" }
          : undefined,
    },
    {
      key: "pagado",
      label: "Transferido",
      value: formatCentavos(r.pagadoCentavos),
      icon: <Wallet {...ICON_PROPS} />,
    },
  ];
}

function statsCasos(r: ResumenAdmin): StatItem[] {
  return [
    {
      key: "disputas",
      label: "Disputas abiertas",
      value: String(r.disputasAbiertas),
      icon: <Scale {...ICON_PROPS} />,
      badge:
        r.disputasAbiertas > 0
          ? { label: "Requiere acción", variant: "danger" }
          : undefined,
    },
    {
      key: "reembolsos",
      label: "Reembolsos pendientes",
      value: String(r.reembolsosPendientes),
      caption: "Pendientes de confirmar en Mercado Pago",
      icon: <RefreshCw {...ICON_PROPS} />,
      badge:
        r.reembolsosPendientes > 0
          ? { label: "Reintentar", variant: "warning" }
          : undefined,
    },
    {
      key: "pagos-revision",
      label: "Pagos en revisión",
      value: String(r.pagosEnRevision),
      icon: <ShieldAlert {...ICON_PROPS} />,
    },
    {
      key: "ordenes-revision",
      label: "Órdenes en revisión",
      value: String(r.ordenesEnRevision),
      icon: <AlertTriangle {...ICON_PROPS} />,
    },
  ];
}

function AdminResumenPage() {
  const navigate = useNavigate();
  const { resumen, resumenLoading, resumenError, recargarResumen } =
    useAdminShell();

  if (!resumen && resumenError) {
    return (
      <InlineAlert
        variant="danger"
        actions={
          <Button
            title="Reintentar"
            variant="outline"
            onClick={recargarResumen}
          />
        }
      >
        {resumenError}
      </InlineAlert>
    );
  }
  if (!resumen) return <PageLoader label="Cargando resumen..." />;

  const enRevision = resumen.pagosEnRevision + resumen.ordenesEnRevision;

  return (
    <>
      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Cobros"
        actions={
          <Button
            title="Actualizar"
            variant="outline"
            size="sm"
            icon={<RefreshCw size={16} strokeWidth={2} />}
            loading={resumenLoading}
            onClick={recargarResumen}
          />
        }
      >
        <StatGroup items={statsFinancieros(resumen)} />
        <InlineAlert variant="neutral" icon={null} live="off" size="small">
          {`Actualizado: ${formatDateTime(resumen.generadoEn)}`}
        </InlineAlert>
      </Card>

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Transferencias a vendedores"
        actions={
          <Button
            title="Ir a transferencias"
            variant="outline"
            size="sm"
            onClick={() => navigate(ADMIN_PATHS.transferencias)}
          />
        }
      >
        <StatGroup items={statsTransferencias(resumen)} />
      </Card>

      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Casos abiertos"
      >
        <StatGroup items={statsCasos(resumen)} />
        {resumen.disputasAbiertas > 0 && (
          <InlineAlert
            variant="warning"
            actions={
              <Button
                title="Ver disputas"
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_PATHS.disputas)}
              />
            }
          >
            {`Hay ${resumen.disputasAbiertas} disputa(s) abierta(s) con fondos congelados.`}
          </InlineAlert>
        )}
        {enRevision > 0 && (
          <InlineAlert
            variant="warning"
            actions={
              <Button
                title="Ver revisiones"
                variant="outline"
                size="sm"
                onClick={() => navigate(ADMIN_PATHS.revisiones)}
              />
            }
          >
            {`Hay ${enRevision} revisión(es) pendiente(s) de pagos u órdenes.`}
          </InlineAlert>
        )}
      </Card>
    </>
  );
}

export default AdminResumenPage;
