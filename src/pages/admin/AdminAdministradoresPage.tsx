import { UserMinus, UserPlus } from "lucide-react";
import Card from "../../components/Card/Card";
import DataTable from "../../components/DataTable/DataTable";
import type {
  ColumnDef,
  TableAction,
} from "../../components/DataTable/DataTable.types";
import ConfirmDialog from "../../components/ConfirmDialog/ConfirmDialog";
import FormField from "../../components/Form/FormField";
import Button from "../../components/Button/Button";
import InlineAlert from "../../components/InlineAlert/InlineAlert";
import Tag from "../../components/Tag/Tag";
import StatusIndicator from "../../components/StatusIndicator/StatusIndicator";
import { usernameStatusIndicator } from "../../utils/username.util";
import ToastContainer from "../../components/Toast/ToastContainer";
import { useToast } from "../../hooks/useToast";
import { useSession } from "../../hooks/useSession";
import { useAdministradores } from "../../hooks/useAdministradores";
import { useCrearAdministrador } from "../../hooks/useCrearAdministrador";
import { useRevocarAdministrador } from "../../hooks/useRevocarAdministrador";
import { formatDateTime } from "../../utils/format.util";
import type { Administrador } from "../../interfaces";

const ICON = { size: 18, strokeWidth: 1.5 } as const;

const PASSWORD_HINT =
  "Entre 8 y 72 caracteres, con al menos una mayúscula y un número.";

function AdminAdministradoresPage() {
  const { toasts, addToast, removeToast } = useToast();
  const { user } = useSession();
  const admins = useAdministradores();
  const crear = useCrearAdministrador(addToast, admins.reload);
  const revocar = useRevocarAdministrador(addToast, admins.reload);

  const esYo = (row: Administrador) => row.id === user?.id;

  const columns: ColumnDef<Administrador>[] = [
    {
      key: "email",
      header: "Email",
      truncateLines: 1,
      renderCell: (_value, row) =>
        esYo(row) ? (
          <Tag label={`${row.email} (vos)`} variant="primary" size="sm" title={row.email} />
        ) : (
          row.email
        ),
      cellTitle: (_value, row) => row.email,
    },
    {
      key: "username",
      header: "Usuario",
      renderCell: (value) => (typeof value === "string" ? `@${value}` : "—"),
    },
    {
      key: "creadoEn",
      header: "Alta",
      width: 150,
      renderCell: (value) =>
        formatDateTime(typeof value === "string" ? value : null),
    },
    {
      key: "creadoPor",
      header: "Creado por",
      truncateLines: 1,
      renderCell: (_value, row) => row.creadoPor?.email ?? "Inicial (bootstrap)",
      cellTitle: (_value, row) => row.creadoPor?.email,
    },
  ];

  const actions: TableAction<Administrador>[] = [
    {
      label: "Revocar",
      icon: <UserMinus {...ICON} />,
      color: "error",
      onClick: revocar.abrir,
      // El backend también lo rechaza (403 AUTO_REVOCACION); se evita desde la UI.
      disabled: esYo,
    },
  ];

  const unico = (admins.data?.length ?? 0) <= 1;

  return (
    <>
      <Card
        as="section"
        variant="section"
        headingLevel={2}
        title="Administradores"
        actions={
          <Button
            title="Nuevo administrador"
            icon={<UserPlus size={16} strokeWidth={2} />}
            onClick={crear.abrir}
          />
        }
      >
        <InlineAlert variant="neutral" icon={null} live="off" size="small">
          Crear un administrador genera una cuenta NUEVA con acceso total al
          panel; no promueve usuarios existentes. Revocar pasa la cuenta a
          comprador con efecto inmediato.
        </InlineAlert>
        {unico && admins.data && (
          <InlineAlert variant="info" size="small">
            Sos el único administrador: no se puede revocar el último.
          </InlineAlert>
        )}
        <DataTable
          ariaLabel="Administradores"
          columns={columns}
          rows={admins.data ?? []}
          actions={actions}
          loading={admins.loading}
          loadingMessage="Cargando administradores..."
          error={admins.error}
          errorAction={
            <Button title="Reintentar" variant="outline" onClick={admins.reload} />
          }
          emptyMessage="No hay administradores."
          pagination
        />
      </Card>

      <ConfirmDialog
        open={crear.abierto}
        title="Nuevo administrador"
        message="Se crea una cuenta nueva con rol de administrador. Compartí la contraseña por un canal seguro y pedí que la cambie."
        confirmLabel="Crear administrador"
        cancelLabel="Cancelar"
        variant="warning"
        loading={crear.loading}
        confirmDisabled={crear.invalido}
        contentLayout="stack"
        onConfirm={crear.enviar}
        onCancel={crear.cerrar}
      >
        <FormField
          label="Email"
          name="nuevo-admin-email"
          type="email"
          value={crear.form.email}
          onChange={crear.handleChange("email")}
          placeholder="admin@ejemplo.com"
          error={crear.errores.email}
          required
          fullWidth
          autoComplete="off"
        />
        <FormField
          label="Nombre de usuario (opcional)"
          name="nuevo-admin-username"
          type="text"
          value={crear.form.username}
          onChange={crear.handleChange("username")}
          placeholder="usuario_admin"
          error={crear.errores.username}
          rightElement={<StatusIndicator {...usernameStatusIndicator(crear.usernameStatus)} />}
          fullWidth
          autoComplete="off"
        />
        <FormField
          label="Contraseña"
          name="nuevo-admin-password"
          type="password"
          toggleable
          value={crear.form.password}
          onChange={crear.handleChange("password")}
          error={crear.errores.password}
          hint={PASSWORD_HINT}
          required
          fullWidth
          autoComplete="new-password"
        />
        <FormField
          label="Confirmar contraseña"
          name="nuevo-admin-password-confirm"
          type="password"
          toggleable
          value={crear.form.confirmPassword}
          onChange={crear.handleChange("confirmPassword")}
          error={crear.errores.confirmPassword}
          required
          fullWidth
          autoComplete="new-password"
        />
      </ConfirmDialog>

      <ConfirmDialog
        open={revocar.abierto}
        title="Revocar administrador"
        message="La cuenta pasa a comprador y pierde el acceso al panel en su próxima acción. Podés volver a darle acceso creando otra cuenta."
        details={
          revocar.admin
            ? [
                { label: "Email", value: revocar.admin.email },
                {
                  label: "Usuario",
                  value: revocar.admin.username ? `@${revocar.admin.username}` : "—",
                },
              ]
            : undefined
        }
        confirmLabel="Revocar"
        cancelLabel="Volver"
        variant="danger"
        loading={revocar.loading}
        onConfirm={revocar.enviar}
        onCancel={revocar.cerrar}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

export default AdminAdministradoresPage;
