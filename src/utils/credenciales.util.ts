import { USERNAME_REGEX } from "../hooks/useUsernameAvailability";

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;
export const EMAIL_MAX = 255;

// Formato básico (el backend valida con zod): algo@dominio.tld, sin espacios.
// Equivale a /^[^\s@]+@[^\s@]+\.[^\s@]+$/ pero en tiempo lineal: esa regex
// backtrackea de forma cuadrática en el dominio (Sonar S5852 / ReDoS).
function esFormatoEmail(email: string): boolean {
  const arroba = email.indexOf("@");
  // Parte local no vacía, exactamente un "@" y ningún espacio (mismo \s de JS).
  if (arroba <= 0 || email.includes("@", arroba + 1) || /\s/.test(email)) {
    return false;
  }
  // El dominio necesita un "." que no sea ni el primer ni el último carácter.
  const dominio = email.slice(arroba + 1);
  const punto = dominio.indexOf(".", 1);
  return punto !== -1 && punto < dominio.length - 1;
}

/** Mismas reglas que el backend para registro/alta de admin. */
export function validarEmail(email: string): string | undefined {
  const limpio = email.trim();
  if (!limpio) return "El email es obligatorio";
  if (limpio.length > EMAIL_MAX) {
    return `El email no puede superar los ${EMAIL_MAX} caracteres`;
  }
  if (!esFormatoEmail(limpio)) return "Ingresá un email válido";
  return undefined;
}

/** 8..72 caracteres, al menos una mayúscula y un número (igual que el registro). */
export function validarPassword(password: string): string | undefined {
  if (!password) return "La contraseña es obligatoria";
  if (password.length < PASSWORD_MIN) {
    return `La contraseña debe tener al menos ${PASSWORD_MIN} caracteres`;
  }
  if (password.length > PASSWORD_MAX) {
    return `La contraseña no puede superar los ${PASSWORD_MAX} caracteres`;
  }
  if (!/[A-Z]/.test(password)) {
    return "La contraseña debe tener al menos una mayúscula";
  }
  if (!/\d/.test(password)) return "La contraseña debe tener al menos un número";
  return undefined;
}

export function validarConfirmacionPassword(
  password: string,
  confirmacion: string,
): string | undefined {
  if (!confirmacion) return "Repetí la contraseña";
  return password === confirmacion ? undefined : "Las contraseñas no coinciden.";
}

/** Username opcional: vacío es válido; si viene, 3-30 caracteres [A-Za-z0-9_] (como el registro). */
export function validarUsernameOpcional(username: string): string | undefined {
  const limpio = username.trim();
  if (!limpio) return undefined;
  return USERNAME_REGEX.test(limpio)
    ? undefined
    : "3-30 caracteres: letras, números y guion bajo";
}
