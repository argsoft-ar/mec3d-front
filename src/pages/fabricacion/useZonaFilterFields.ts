import type { FilterField } from "../../components/Filter/FilterPanel.types";
import type { TagListItem } from "../../components/Tag/TagList.types";
import { useZonaFilterOptions } from "../../hooks/useZonaFilterOptions";
import { MAX_CODIGOS_ZONA_FILTRO, type ZonaFiltro } from "../../interfaces";

export const EMPTY_ZONA_FILTRO: ZonaFiltro = {
  provincias: [],
  departamentos: [],
  localidades: [],
};

export function hasZonaFiltro(filter: ZonaFiltro): boolean {
  return (
    filter.provincias.length > 0 ||
    filter.departamentos.length > 0 ||
    filter.localidades.length > 0
  );
}

/**
 * Mapea el filtro de zona (provincia → departamento → localidad, en cascada) a
 * campos genéricos de `FilterPanel` (`multi-select`) y a etiquetas removibles.
 * Al quitar un nivel se descartan los hijos huérfanos.
 */
export function useZonaFilterFields(
  value: ZonaFiltro,
  onChange: (value: ZonaFiltro) => void,
  disabled = false,
) {
  const options = useZonaFilterOptions(value.provincias, value.departamentos);

  function changeDepartamentos(
    departamentos: string[],
    provincias: string[] = value.provincias,
  ) {
    const localidades = value.localidades.filter((l) => {
      const departamento = options.getLocalidadDepartamento(l);
      return departamento !== undefined && departamentos.includes(departamento);
    });
    onChange({ provincias, departamentos, localidades });
  }

  function changeProvincias(provincias: string[]) {
    const departamentos = value.departamentos.filter((d) => {
      const provincia = options.getDepartamentoProvincia(d);
      return provincia !== undefined && provincias.includes(provincia);
    });
    changeDepartamentos(departamentos, provincias);
  }

  function changeLocalidades(localidades: string[]) {
    onChange({ ...value, localidades });
  }

  const fields: FilterField[] = [
    {
      kind: "multi-select",
      id: "zona-provincias",
      label: "Provincias",
      options: options.provinciaOptions,
      value: value.provincias,
      onChange: changeProvincias,
      disabled,
      loading: options.loadingProvincias,
      maxSelected: MAX_CODIGOS_ZONA_FILTRO,
      emptyMessage: "No hay provincias disponibles.",
      searchPlaceholder: "Buscar provincia…",
    },
    {
      kind: "multi-select",
      id: "zona-departamentos",
      label: "Departamentos / partidos",
      options: options.departamentoOptions,
      value: value.departamentos,
      onChange: (departamentos) => changeDepartamentos(departamentos),
      disabled: disabled || value.provincias.length === 0,
      loading: options.loadingDepartamentos,
      maxSelected: MAX_CODIGOS_ZONA_FILTRO,
      emptyMessage: "No hay departamentos para las provincias elegidas.",
      placeholder:
        value.provincias.length === 0
          ? "Elegí una provincia primero"
          : undefined,
      searchPlaceholder: "Buscar departamento…",
    },
    {
      kind: "multi-select",
      id: "zona-localidades",
      label: "Localidades",
      options: options.localidadOptions,
      value: value.localidades,
      onChange: changeLocalidades,
      disabled: disabled || value.departamentos.length === 0,
      loading: options.loadingLocalidades,
      maxSelected: MAX_CODIGOS_ZONA_FILTRO,
      emptyMessage: "No hay localidades para los departamentos elegidos.",
      placeholder:
        value.departamentos.length === 0
          ? "Elegí un departamento primero"
          : undefined,
      searchPlaceholder: "Buscar localidad…",
    },
  ];

  const chips: TagListItem[] = [
    ...value.provincias.map((id) => ({
      key: `p-${id}`,
      label: options.getProvinciaNombre(id),
      variant: "primary" as const,
      onRemove: () =>
        changeProvincias(value.provincias.filter((p) => p !== id)),
    })),
    ...value.departamentos.map((id) => ({
      key: `d-${id}`,
      label: options.getDepartamentoNombre(id),
      variant: "info" as const,
      onRemove: () =>
        changeDepartamentos(value.departamentos.filter((d) => d !== id)),
    })),
    ...value.localidades.map((id) => ({
      key: `l-${id}`,
      label: options.getLocalidadNombre(id),
      variant: "neutral" as const,
      onRemove: () =>
        changeLocalidades(value.localidades.filter((l) => l !== id)),
    })),
  ];

  return {
    fields,
    chips,
    error: options.error,
    clear: () => onChange(EMPTY_ZONA_FILTRO),
  };
}
