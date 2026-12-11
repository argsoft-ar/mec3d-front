import { useState, useEffect, useRef } from "react";
import type React from "react";
import Layout from "../../components/Layout/Layout";
import Avatar from "../../components/Avatar/Avatar";
import Card from "../../components/Card/Card";
import Button from "../../components/Button/Button";
import ButtonGroup from "../../components/ButtonGroup/ButtonGroup";
import Form from "../../components/Form/Form";
import FormField from "../../components/Form/FormField";
import Stack from "../../components/Stack/Stack";
import Tag from "../../components/Tag/Tag";
import Text from "../../components/Text/Text";
import ToastContainer from "../../components/Toast/ToastContainer";
import { useToast } from "../../hooks/useToast";
import { useGeoref } from "../../hooks/useGeoref";
import { useUsernameAvailability } from "../../hooks/useUsernameAvailability";
import { usuarioService } from "../../services/usuario.service";
import { matchLocalidadId, toZonaId } from "../../services/georef.service";
import {
  AVISO_COOLDOWN_CUENTA,
  MAX_CUENTA_MERCADOPAGO,
  validarCuentaMercadopago,
} from "../../utils/cuenta.util";
import { formatDateTime } from "../../utils/format.util";
import type {
  ApiError,
  PerfilCompleto,
  UpdateProfileDTO,
} from "../../interfaces";
import type { SelectOption } from "../../types";
import PageLoader from "../../components/PageLoader/PageLoader";
import StatusIndicator from "../../components/StatusIndicator/StatusIndicator";
import { usernameStatusIndicator } from "../../utils/username.util";
import { displayNameFromEmail, getRoleLabel } from "../../utils/designer.util";

function deriveInitials(email: string): string {
  return email.charAt(0).toUpperCase();
}

interface ProfileFieldConfig {
  label: string;
  name: keyof typeof EMPTY_PROFILE_FORM;
  type: "text" | "textarea";
  placeholder: string;
  fullWidth?: boolean;
}

const EMPTY_PROFILE_FORM = {
  username: "",
  tagline: "",
  descripcion: "",
  experiencia: "",
  cuentaMercadopago: "",
  telefono: "",
  direccion: "",
};

const PROFILE_TEXT_FIELDS: ProfileFieldConfig[] = [
  {
    label: "Descripción",
    name: "descripcion",
    type: "textarea",
    placeholder: "Contá quién sos y qué hacés",
    fullWidth: true,
  },
  {
    label: "Experiencia",
    name: "experiencia",
    type: "textarea",
    placeholder: "Tu experiencia en impresión 3D",
    fullWidth: true,
  },
  {
    label: "Teléfono",
    name: "telefono",
    type: "text",
    placeholder: "Tu número de contacto",
  },
  {
    label: "Dirección",
    name: "direccion",
    type: "text",
    placeholder: "Tu dirección",
  },
];

const PROFILE_PAYLOAD_FIELDS: (keyof typeof EMPTY_PROFILE_FORM)[] = [
  "username",
  "tagline",
  "descripcion",
  "experiencia",
  "cuentaMercadopago",
  "telefono",
  "direccion",
];

/** Arma el payload solo con los campos modificados respecto del perfil guardado. */
function buildProfilePayload(
  profileForm: typeof EMPTY_PROFILE_FORM,
  profile: PerfilCompleto | null,
  localidadId: string,
  preselectedLocalidadId: string | null,
): UpdateProfileDTO {
  const payload: UpdateProfileDTO = {};
  for (const field of PROFILE_PAYLOAD_FIELDS) {
    const value =
      field === "cuentaMercadopago"
        ? profileForm[field].trim()
        : profileForm[field];
    const original = profile?.[field] ?? "";
    if (value === original) continue;
    // never resend an empty username, backend treats "" as an explicit taken-check
    if (field === "username" && value === "") continue;
    payload[field] = value;
  }
  // Solo se envía la localidad si el usuario la cambió: la opción preseleccionada
  // (posible match de 8 dígitos) no debe pisar el id de 11 guardado.
  if (
    localidadId &&
    localidadId !== profile?.georefLocalidadId &&
    localidadId !== preselectedLocalidadId
  ) {
    payload.zonaId = toZonaId(localidadId);
    payload.georefLocalidadId = localidadId;
  }
  return payload;
}

interface ZonaFieldConfig {
  label: string;
  name: string;
  value: string;
  options: SelectOption[];
  onChangeFn: (id: string) => void;
  disabled: boolean;
}

function Account() {
  const { toasts, addToast, removeToast } = useToast();
  const {
    provincias,
    departamentos,
    localidades,
    provinciaId,
    departamentoId,
    localidadId,
    selectProvincia,
    selectDepartamento,
    selectLocalidad,
  } = useGeoref();

  const [profile, setProfile] = useState<PerfilCompleto | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(EMPTY_PROFILE_FORM);
  const georefInitializedRef = useRef(false);
  // Opción preseleccionada equivalente a la localidad guardada (puede diferir en formato 8/11).
  const preselectedLocalidadRef = useRef<string | null>(null);
  const { status: usernameStatus } = useUsernameAvailability(
    profileForm.username,
    profile?.username ?? "",
  );

  useEffect(() => {
    usuarioService
      .getMyProfile()
      .then((p) => {
        georefInitializedRef.current = false;
        setProfile(p);
        setProfileForm({
          username: p.username ?? "",
          tagline: p.tagline ?? "",
          descripcion: p.descripcion ?? "",
          experiencia: p.experiencia ?? "",
          cuentaMercadopago: p.cuentaMercadopago ?? "",
          telefono: p.telefono ?? "",
          direccion: p.direccion ?? "",
        });
      })
      .catch(() => addToast("No se pudo cargar el perfil", "error"))
      .finally(() => setLoadingProfile(false));
  }, [addToast]);

  function handleProfileChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSaveProfile() {
    if (cuentaError) {
      addToast(cuentaError, "warning");
      return;
    }
    setSavingProfile(true);
    try {
      const payload = buildProfilePayload(
        profileForm,
        profile,
        localidadId,
        preselectedLocalidadRef.current,
      );
      const updated = await usuarioService.updateProfile(payload);
      if (payload.georefLocalidadId) preselectedLocalidadRef.current = null;
      setProfile(updated);
      addToast("Perfil actualizado", "success");
    } catch (err) {
      if ((err as ApiError).status === 409) {
        addToast("El nombre de usuario ya está en uso", "error");
      } else {
        addToast("Error al guardar el perfil", "error");
      }
    } finally {
      setSavingProfile(false);
    }
  }

  useEffect(() => {
    if (georefInitializedRef.current) return;
    const locId = profile?.georefLocalidadId;
    if (!locId) return;
    if (provincias.options.length === 0) return;

    const provId = locId.slice(0, 2);
    const deptId = locId.slice(0, 5);

    if (provinciaId !== provId) {
      selectProvincia(provId);
      return;
    }
    if (departamentos.options.length === 0) return;
    if (departamentoId !== deptId) {
      selectDepartamento(deptId);
      return;
    }
    if (localidades.options.length === 0) return;

    const matched = matchLocalidadId(
      localidades.options.map((o) => o.value),
      locId,
    );
    preselectedLocalidadRef.current = matched ?? null;
    selectLocalidad(matched ?? locId);
    georefInitializedRef.current = true;
  }, [
    profile,
    provincias.options,
    departamentos.options,
    localidades.options,
    provinciaId,
    departamentoId,
    selectProvincia,
    selectDepartamento,
    selectLocalidad,
  ]);

  const zonaFields: ZonaFieldConfig[] = [
    {
      label: "Provincia",
      name: "provinciaId",
      value: provinciaId,
      options: provincias.options,
      onChangeFn: selectProvincia,
      disabled: savingProfile,
    },
    {
      label: "Partido / Departamento",
      name: "departamentoId",
      value: departamentoId,
      options: departamentos.options,
      onChangeFn: selectDepartamento,
      disabled: savingProfile || !provinciaId,
    },
    {
      label: "Localidad",
      name: "localidadId",
      value: localidadId,
      options: localidades.options,
      onChangeFn: selectLocalidad,
      disabled: savingProfile || !departamentoId,
    },
  ];

  const displayName = profile ? displayNameFromEmail(profile.email) : "Usuario";
  const initials = profile ? deriveInitials(profile.email) : "U";

  const cuentaError = validarCuentaMercadopago(profileForm.cuentaMercadopago);
  const cuentaEnCooldown = profile?.cuentaMercadopagoEnCooldown === true;
  const cuentaHint = (
    <>
      {cuentaEnCooldown && (
        <Text tone="warning" weight="semibold">
          Tu cuenta fue actualizada; los cobros se habilitan el{" "}
          {formatDateTime(profile?.cuentaMercadopagoHabilitadaDesde)}.{" "}
        </Text>
      )}
      {AVISO_COOLDOWN_CUENTA}
    </>
  );

  let usernameHint: string | undefined;
  if (usernameStatus === "checking")
    usernameHint = "Comprobando disponibilidad...";
  else if (usernameStatus === "available") usernameHint = "Disponible";

  let usernameError: string | undefined;
  if (usernameStatus === "taken")
    usernameError = "Nombre de usuario no disponible";
  else if (usernameStatus === "invalid")
    usernameError = "3-30 caracteres: letras, números y guion bajo";

  if (loadingProfile)
    return (
      <Layout>
        <PageLoader />
      </Layout>
    );

  return (
    <Layout>
      <Card
        as="section"
        disableHover
        headingLevel={1}
        icon={<Avatar initials={initials} size="sm" />}
        title={displayName}
        subtitle={profile?.tagline ?? profile?.email ?? ""}
        meta={
          (profile?.rolPrincipal || profile?.puntuacion !== undefined) && (
            <>
              {profile?.rolPrincipal && (
                <Tag label={getRoleLabel(profile.rolPrincipal)} size="sm" />
              )}
              {profile?.puntuacion !== undefined && (
                <Text>★ {profile.puntuacion.toFixed(1)}</Text>
              )}
            </>
          )
        }
      >
        <Stack gap="lg">
          <Form columns={2}>
            <FormField
              label="Email"
              name="email"
              type="text"
              value={profile?.email ?? ""}
              onChange={() => {}}
              disabled
            />
            <FormField
              label="Nombre de usuario"
              name="username"
              type="text"
              value={profileForm.username}
              onChange={handleProfileChange}
              placeholder="tu_usuario"
              disabled={savingProfile}
              rightElement={
                <StatusIndicator {...usernameStatusIndicator(usernameStatus)} />
              }
              hint={usernameHint}
              error={usernameError}
            />
            {PROFILE_TEXT_FIELDS.map((f) => (
              <FormField
                key={f.name}
                label={f.label}
                name={f.name}
                type={f.type}
                value={profileForm[f.name]}
                onChange={handleProfileChange}
                placeholder={f.placeholder}
                fullWidth={f.fullWidth}
                disabled={savingProfile}
              />
            ))}
            <FormField
              label="Cuenta de Mercado Pago"
              name="cuentaMercadopago"
              type="text"
              value={profileForm.cuentaMercadopago}
              onChange={handleProfileChange}
              placeholder="CBU/CVU (22 dígitos), alias o email"
              maxLength={MAX_CUENTA_MERCADOPAGO}
              fullWidth
              disabled={savingProfile}
              error={cuentaError}
              hint={cuentaHint}
            />
            {zonaFields.map((f) => (
              <FormField
                key={f.name}
                label={f.label}
                name={f.name}
                type="select"
                value={f.value}
                onChange={(e) => f.onChangeFn(e.target.value)}
                options={f.options}
                disabled={f.disabled}
              />
            ))}
          </Form>
          <ButtonGroup stackOnMobile>
            <Button
              title="Guardar cambios"
              variant="primary"
              type="button"
              loading={savingProfile}
              disabled={cuentaError !== undefined}
              onClick={handleSaveProfile}
            />
          </ButtonGroup>
        </Stack>
      </Card>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </Layout>
  );
}

export default Account;
