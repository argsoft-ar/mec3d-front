import { useCallback, useState } from "react";
import type React from "react";
import { adminService } from "../services/admin.service";
import { authService } from "../services/api";
import { HttpError, getErrorToast } from "../services/http.client";
import { useUsernameAvailability } from "./useUsernameAvailability";
import { registrarSiAdminDenegado } from "../utils/admin-access.util";
import {
  EMAIL_MAX,
  PASSWORD_MAX,
  validarConfirmacionPassword,
  validarEmail,
  validarPassword,
  validarUsernameOpcional,
} from "../utils/credenciales.util";
import type { AddToast } from "../types";

export interface NuevoAdminForm {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

type NuevoAdminCampo = keyof NuevoAdminForm;
type NuevoAdminErrores = Partial<Record<NuevoAdminCampo, string>>;

const FORM_VACIO: NuevoAdminForm = {
  email: "",
  username: "",
  password: "",
  confirmPassword: "",
};

const MAX_POR_CAMPO: Record<NuevoAdminCampo, number> = {
  email: EMAIL_MAX,
  username: 30,
  password: PASSWORD_MAX,
  confirmPassword: PASSWORD_MAX,
};

function validarForm(form: NuevoAdminForm): NuevoAdminErrores {
  return {
    email: validarEmail(form.email),
    username: validarUsernameOpcional(form.username),
    password: validarPassword(form.password),
    confirmPassword: validarConfirmacionPassword(
      form.password,
      form.confirmPassword,
    ),
  };
}

/** Error 409/400 del backend mapeado al campo correspondiente. */
function errorDeCampo(
  error: unknown,
): { campo: NuevoAdminCampo; mensaje: string } | null {
  if (!(error instanceof HttpError)) return null;
  if (error.status === 409) {
    if (/usuario/i.test(error.message)) {
      return { campo: "username", mensaje: error.message };
    }
    if (/email/i.test(error.message)) {
      return { campo: "email", mensaje: error.message };
    }
  }
  if (error.status === 400) {
    const [first] = error.details;
    const campo = (["email", "username", "password"] as const).find((c) =>
      first?.path.endsWith(c),
    );
    if (campo && first) return { campo, mensaje: first.message };
  }
  return null;
}

/** POST /admin/administradores: crea una cuenta NUEVA con rol admin. */
export function useCrearAdministrador(addToast: AddToast, onDone: () => void) {
  const [abierto, setAbierto] = useState(false);
  const [form, setForm] = useState<NuevoAdminForm>(FORM_VACIO);
  const [touched, setTouched] = useState<Partial<Record<NuevoAdminCampo, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<NuevoAdminErrores>({});
  const [loading, setLoading] = useState(false);

  // Misma comprobación de disponibilidad que el registro.
  const { status: usernameStatus } = useUsernameAvailability(
    abierto ? form.username : "",
    "",
    authService.checkUsernameDisponible,
  );

  const abrir = useCallback(() => {
    setForm(FORM_VACIO);
    setTouched({});
    setServerErrors({});
    setAbierto(true);
  }, []);

  const cerrar = useCallback(() => {
    setAbierto(false);
    // La contraseña no queda en memoria después de cerrar.
    setForm(FORM_VACIO);
  }, []);

  const handleChange = useCallback(
    (campo: NuevoAdminCampo) =>
      (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        const value = e.target.value.slice(0, MAX_POR_CAMPO[campo]);
        setForm((prev) => ({ ...prev, [campo]: value }));
        setTouched((prev) => ({ ...prev, [campo]: true }));
        setServerErrors((prev) => ({ ...prev, [campo]: undefined }));
      },
    [],
  );

  const errores = validarForm(form);
  const usernameNoDisponible =
    usernameStatus === "taken" ? "Nombre de usuario no disponible" : undefined;
  const visibles: NuevoAdminErrores = {};
  for (const campo of Object.keys(FORM_VACIO) as NuevoAdminCampo[]) {
    visibles[campo] =
      serverErrors[campo] ?? (touched[campo] ? errores[campo] : undefined);
  }
  visibles.username ??= usernameNoDisponible;

  const invalido =
    Object.values(errores).some(Boolean) ||
    Object.values(serverErrors).some(Boolean) ||
    usernameStatus === "taken" ||
    usernameStatus === "checking";

  const enviar = useCallback(async () => {
    if (Object.values(validarForm(form)).some(Boolean)) {
      setTouched({ email: true, username: true, password: true, confirmPassword: true });
      return;
    }
    setLoading(true);
    try {
      const username = form.username.trim();
      const res = await adminService.crearAdministrador({
        email: form.email.trim(),
        password: form.password,
        ...(username ? { username } : {}),
      });
      const detalle = res.data ? `: ${res.data.email}` : "";
      addToast(
        `Administrador creado${detalle}`,
        "success",
      );
      setAbierto(false);
      setForm(FORM_VACIO);
      onDone();
    } catch (error) {
      registrarSiAdminDenegado(error);
      const deCampo = errorDeCampo(error);
      if (deCampo) {
        setServerErrors((prev) => ({ ...prev, [deCampo.campo]: deCampo.mensaje }));
        return;
      }
      const { message, type } = getErrorToast(
        error,
        "No se pudo crear el administrador",
      );
      addToast(message, type);
    } finally {
      setLoading(false);
    }
  }, [form, addToast, onDone]);

  return {
    abierto,
    form,
    errores: visibles,
    usernameStatus,
    invalido,
    loading,
    handleChange,
    abrir,
    cerrar,
    enviar,
  };
}
