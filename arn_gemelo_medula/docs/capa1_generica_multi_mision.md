# Capa 1 Genérica Multi-Misión (Artemis II e Inspiration4)

**Etiqueta epistémica obligatoria de la corrida Inspiration4:**
> **SIMULACIÓN con dosis LEO reconstruida + respuesta biológica proxy de Inspiration4 — NO es una predicción de Artemis II ni utiliza datos del chip AVATAR.**

Este documento describe la generalización de `capa1/` para aceptar **perfiles de misión estandarizados en JSON** (`LEO` y `DEEP_SPACE`), manteniendo retrocompatibilidad total con Artemis II y sin modificar `capa2/`, `capa3/`, `src/arn_gemelo/cli.py` ni `criterio_falsacion_previo.md` (SHA-256 intacto: `0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`).

---

## (a) Esquema de entrada estandarizado de perfil de misión

Los perfiles se almacenan en `perfiles/*.json` y son validados por `capa1/perfil_mision.py` (`load_mission_profile`). Se invocan desde CLI con:

```bash
# Perfil Inspiration4 (LEO)
python3 -m capa1.cli --mission-profile perfiles/mision_inspiration4.json \
  --output-json resultados/inspiration4_cadena_3capas/capa1_inspiration4.json

# Perfil Artemis II (DEEP_SPACE, equivalente exacto al modo legacy)
python3 -m capa1.cli --mission-profile perfiles/mision_artemis2.json \
  --output-json /tmp/capa1_artemis2.json
```

### Campos del esquema JSON (`schema_version: "1.0.0"`)

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `mission_name` | string | Sí | Nombre legible de la misión (p. ej. `"SpaceX Inspiration4 (Crew Dragon Resilience)"`). |
| `mission_id` | string | No | Identificador corto estable (`"inspiration4"`, `"artemis2"`). |
| `orbit_type` | `"LEO"` \| `"DEEP_SPACE"` | Sí | Selecciona la física orbital de Capa 1: corte geomagnético dipolar + SAA atrapada (`LEO`) o transmisión radial + sombra lunar (`DEEP_SPACE`). |
| `date_range` | `{"start": "YYYY-MM-DD", "end": "YYYY-MM-DD"}` | Sí | Ventana temporal de filtrado de efemérides. |
| `ephemeris_source` | objeto | Sí | `path` (CSV con 8 columnas estándar), `provenance_label` (`REAL` o `RECONSTRUIDO`) y `description`. |
| `solar_data_source` | objeto | Sí | `path` (CSV diario con esquema NOAA/Oulu), `provenance_label` y `description`. |
| `shielding` | objeto | No | `spacecraft`, `equivalent_al_g_cm2`, `dose_attenuation_factor`, `notes`. |
| `leo_environment` | objeto | Solo `LEO` | Parámetros de `gcr_geomagnetic_cutoff` (Smart & Shea, 2005) y `trapped_radiation_saa` (parametrización AE9/AP9-LEO). |
| `epistemic_label` | string | No | Etiqueta epistémica que se propaga al JSON de salida de Capa 1. |
| `metadata` | objeto | No | Metadatos libres (NORAD CAT ID, COSPAR, estudios OSDR de referencia). |

### Ejemplo completo (`perfiles/mision_inspiration4.json`)

```json
{
  "schema_version": "1.0.0",
  "mission_id": "inspiration4",
  "mission_name": "SpaceX Inspiration4 (Crew Dragon Resilience)",
  "orbit_type": "LEO",
  "date_range": { "start": "2021-09-15", "end": "2021-09-18" },
  "ephemeris_source": {
    "path": "datos_publicos/efemerides_dragon_inspiration4_RECONSTRUIDO.csv",
    "provenance_label": "RECONSTRUIDO",
    "description": "Órbita LEO reconstruida (Kepler + J2, paso 5 min, 71 h; CelesTrak GP HTTP 404)."
  },
  "solar_data_source": {
    "path": "datos_publicos/actividad_solar_septiembre_2021_REAL.csv",
    "provenance_label": "REAL",
    "description": "NOAA NCEI GOES-16 SGPS L2 (5-min) + Oulu Phi=322 MV + Oulu NM diario."
  },
  "shielding": {
    "spacecraft": "SpaceX Crew Dragon Resilience",
    "equivalent_al_g_cm2": 7.5,
    "dose_attenuation_factor": 1.0
  },
  "leo_environment": {
    "gcr_geomagnetic_cutoff": {
      "model_label": "MODELADO_BADHWAR_ONEILL_2014_CON_CORTE_DIPOLAR_SMART_SHEA_2005",
      "min_transmission_equator": 0.12,
      "max_transmission_high_lat": 0.52,
      "cutoff_scale_gv": 5.5
    },
    "trapped_radiation_saa": {
      "enabled": true,
      "model_label": "MODELADO_AE9_AP9_LEO_PROTONES_ATRAPADOS_SAA",
      "saa_center_lat_deg": -30.0,
      "saa_center_lon_deg": -45.0,
      "saa_sigma_lat_deg": 14.0,
      "saa_sigma_lon_deg": 28.0,
      "reference_altitude_km": 400.0,
      "altitude_scale_km": 115.0,
      "peak_dose_rate_at_400km_mgy_h": 0.07,
      "complex_dsb_fraction_trapped_protons": 0.25
    }
  },
  "epistemic_label": "SIMULACION_DOSIS_LEO_RECONSTRUIDA_INSPIRATION4_CONTRASTE_PROXY_LUNAR_NO_PREDICCION_ARTEMIS_II"
}
```

### Esquema de salida de Capa 1 (invariante entre misiones)

Cada punto de `series` conserva exactamente las 15 claves base esperadas por `capa2/`:
`timestamp`, `t_hours`, `r_geo_km`, `lunar_altitude_km`, `phase`, `geomagnetic_transmission`, `lunar_transmission`, `phi_modulation_mv`, `dose_rate_gcr_mgy_h`, `dose_rate_spe_mgy_h`, `dose_rate_mgy_h`, `phi_simple_dsb_per_cell_h`, `phi_complex_dsb_per_cell_h`, `phi_total_dsb_per_cell_h`, `spe_active`. En misiones `LEO` se agregan tres claves informativas opcionales (`dose_rate_trapped_mgy_h`, `saa_active`, `geomagnetic_cutoff_gv`) sin romper compatibilidad con Capa 2.

---

## (b) Procedencia epistémica: REAL vs. RECONSTRUIDO vs. MODELADO/SINTÉTICO

| Componente | Artemis II (`DEEP_SPACE`, abr 2026) | Inspiration4 (`LEO`, 15–18 sep 2021) |
|---|---|---|
| **Efemérides (`x, y, z, r_geo`)** | **REAL** — NASA JSC FOD NAV BET RevF OEM + JPL Horizons Luna 301 (`efemerides_orion_artemis2_REAL.csv`, 214 pts, paso 1 h) | **RECONSTRUIDO** — Propagación kepleriana + precesión nodal $J_2$ (`efemerides_dragon_inspiration4_RECONSTRUIDO.csv`, 853 pts, paso 5 min, 71 h). CelesTrak GP `CATNR=49220` devolvió **HTTP 404**; SATCAT `49220` confirmó lanzamiento `2021-09-16`, reingreso `2021-09-18` e inclinación `51.64°`. |
| **Flujo protones GOES $\ge 10$ MeV** | **REAL** — NOAA SWPC GOES-18 (5-min vía Wayback Machine, sin SPE) | **REAL** — NOAA NCEI GOES-16 SGPS L2 (5-min NetCDF4, 15–18 sep 2021: max `0.96–1.05 pfu`, `spe_flag = 0`) |
| **Potencial de modulación $\Phi$ (MV)** | **MODELADO / SUPUESTO** — Celda vacía en CSV (Oulu 2026 no publicado aún); usa valor default de `config_radiobiologia.json` | **REAL** — Oulu Cosmic Ray Station `Phi_mon.txt` publicado para sep 2021: **$\Phi = 322$ MV** (transición post-mínimo Ciclo 24/25 → alta permeabilidad GCR) + Oulu NM diario real (`6703–6773 cts/min`) |
| **Espectro GCR y dosis absorbida** | **MODELADO** — Badhwar–O'Neill 2014 compacto + transmisión geomagnética radial + sombra lunar | **MODELADO** — Badhwar–O'Neill 2014 con $\Phi = 322$ MV real + rigidez de corte dipolar $R_c(\lambda_m, h)$ (Smart & Shea, 2005) |
| **Radiación atrapada en SAA** | No aplica (`0.0 mGy`, trayectoria translunar fuera de órbita baja) | **MODELADO (`MODELADO_AE9_AP9_LEO`)** — Parametrización gaussiana geográfica + escala de altitud del cinturón interno (protones AP9 dominantes bajo blindaje de cápsula; electrones AE9 como bremsstrahlung secundario). Confirmado: ni OSDR (0 resultados para `Inspiration4+radiation`) ni SOMA ofrecen series temporales públicas de dosimetría. |
| **Cinética DSB/reparación (Capa 2) y marcadores simulados (Capa 3)** | **SINTÉTICO / SIMULADO** (sin datos biológicos reales de Artemis II) | **SINTÉTICO / SIMULADO** (contrastado contra datos clínicos **REALES** de 4 astronautas `C001`–`C004` en `OSD-569`/`OSD-575` armonizados con NHANES 2021–2023) |

---

## (c) Limitaciones de la reconstrucción de trayectoria y ambiente de Inspiration4

1. **Ausencia de TLE histórico en CelesTrak:** CelesTrak GP solo retiene objetos en órbita actual; tras el reingreso del 18 sep 2021 (`OPS_STATUS_CODE = "D"`), `gp.php?CATNR=49220` devuelve HTTP 404 y SATCAT solo conserva la órbita final previa al descenso (`369 × 360 km`, `91.84 min`).
2. **Incertidumbre de fase orbital (RAAN y anomalía media) y cruces SAA:** El RAAN inicial se ancló geométricamente al lanzamiento desde KSC LC-39A (`2021-09-16T00:02:56Z`), pero sin un TLE medido por radar el desfase angular desplaza los minutos exactos de cada cruce por la SAA. No obstante, en 71 h (~44 órbitas de ~96 min) el muestreo estadístico de la SAA (~12–15 pasadas, `147` puntos activos de 5 min) es robusto para la dosis acumulada.
3. **Maniobras impulsivas simplificadas:** El ascenso (primeras 3 h desde ~200 km a `579.4 × 590.6 km`) y el descenso (últimas 6 h hacia `360 × 369 km`) se parametrizan linealmente, sin reproducir los quemados impulsivos exactos de Draco.
4. **Ausencia de dosimetría directa en cabina:** Ni NASA OSDR ni SOMA publican una serie temporal de tasa de dosis medida a bordo de Crew Dragon Resilience. La dosis atrapada en SAA es una parametrización **AE9/AP9-LEO** (distinguiendo físicamente protones AP9 penetrantes frente a electrones AE9 secundarios) calibrada al orden de magnitud publicado en LEO ~585 km (~0.5–0.7 mGy/día), no una lectura instrumental.
5. **No extrapolabilidad directa a Artemis II / chip AVATAR:** Inspiration4 fue un vuelo *in vivo* de 3 días en LEO (~585 km, dominado por protones atrapados de bajo LET en la SAA) medido en sangre periférica; Artemis II será un vuelo de ~10 días en espacio profundo (dominado por GCR con componente HZE de alto LET y riesgo de SPE) con el chip de médula ósea *ex vivo* AVATAR.

---

## (d) Cómo agregar una tercera misión en el futuro (p. ej. ISS, Polaris Dawn, Artemis III)

No se requiere modificar **ninguna línea** de `capa2/`, `capa3/` ni `src/arn_gemelo/cli.py`:

1. **Preparar el CSV de efemérides** en `datos_publicos/` con las 8 columnas estándar:
   `timestamp,x_geo_km,y_geo_km,z_geo_km,r_geo_km,lunar_altitude_km,phase,data_source`.
   - Para misiones `LEO`, usar paso temporal $\le 5$ min para resolver el corte geomagnético y los pasos por la SAA.
   - Etiquetar `data_source` explícitamente como `REAL` (si proviene de OEM/TLE medido) o `RECONSTRUIDO`.
2. **Preparar el CSV solar diario** en `datos_publicos/` con las columnas mínimas:
   `timestamp,proton_flux_gt10mev_pfu,modulation_index_mv,spe_flag,data_source` (idealmente con datos reales de NOAA NCEI GOES y Oulu `Phi_mon.txt`).
3. **Crear un archivo de perfil** en `perfiles/mision_<nombre>.json` copiando `perfiles/mision_inspiration4.json` (si es `LEO`) o `perfiles/mision_artemis2.json` (si es `DEEP_SPACE`), ajustando `date_range`, rutas de CSV, blindaje (`equivalent_al_g_cm2`) y `epistemic_label`.
4. **Ejecutar la cadena completa** sin tocar el motor:
   ```bash
   python3 -m capa1.cli --mission-profile perfiles/mision_<nombre>.json --output-json out/c1.json
   python3 -m capa2.cli --input-json out/c1.json --output-json out/c2.json
   python3 -m capa3.cli --input-json out/c2.json --subject-id SIM_<NOMBRE> --output-json out/c3.json
   ```
5. **Añadir un test unitario** en `tests_radiobiologia/test_capa1_multi_mision.py` verificando carga del perfil, esquema de salida e invariancia con `radiation_scale=0.0`.

---

## (e) Resumen cuantitativo de la corrida Inspiration4 (`capa1 → capa2 → capa3`)

Ejecutada con `python3 scripts/run_inspiration4_3layer_chain.py` (salidas en `resultados/inspiration4_cadena_3capas/`):

| Etapa | Métrica | Resultado (SIMULACIÓN LEO reconstruida) |
|---|---|---|
| **Capa 1** | Puntos / Duración | `853` puntos (paso 5 min) / `71.0 h` (`2021-09-16T00:02:56Z` → `2021-09-18T23:02:56Z`) |
| **Capa 1** | Dosis acumulada total | **`1.8734 mGy`** (tasa media **`0.6333 mGy/día`**, pico `0.3540 mGy/h` en cruce SAA) |
| **Capa 1** | Desglose GCR / SAA / SPE | GCR: `0.4782 mGy` (25.5%) · SAA atrapados: `1.3953 mGy` (74.5%, `147` pts activos) · SPE: `0.0000 mGy` (0%) |
| **Capa 1** | Tasas de roturas DSB pico | `phi_s pico = 0.009290`, `phi_c pico = 0.003099`, `phi_total pico = 0.012389 DSB/célula/h` |
| **Capa 2** | Saturación de reparación | **`False`** (`pico N_total = 0.002027 DSB/célula`, `pico A_apoptosis = 0.00000000`) |
| **Capa 3** | Marcadores desplazados | **`0 / 17`** (porque `A(t) << A_tol = 0.005`) |
| **Memoria** | Pico de RAM | Python `tracemalloc = 2.73 MB`, **RSS máximo proceso = `83.31 MB`** (límite `< 200 MB` cumplido) |

### Contraste científico con los 4 astronautas reales de Inspiration4 (`C001`–`C004`)

Mientras la cadena puramente radiobiológica (daño DSB → saturación de reparación → apoptosis → sigmoide) predice **desplazamiento nulo** a dosis LEO reconstruida (`1.87 mGy` en 71 h), los datos clínicos reales de sangre periférica (`R+1` vs. prevuelo en `OSD-569`/`OSD-575`) muestran movimientos claros y consistentes:
- **`CRP`:** aumentó en **4/4** sujetos (`+24.1%` a `+96.0%`, media `+47.6%`).
- **`GLUCOSE`:** aumentó en **4/4** sujetos (`+13.7%` a `+44.4%`).
- **`WBC`:** disminuyó en **4/4** sujetos (media `-14.6%`).
- **`LYMPHOCYTES_ABS`:** disminuyó en **3/4** sujetos (`-27.3%` a `-48.1%`, linfopenia clásica de vuelo espacial).
- **Contexto `OSD-575` (`Immune_EvePanel`, fuera de NHANES):** `IL-6` subió en **4/4** (`+30.8%` a `+189.7%`) y `TNF-α` subió en **4/4** (`+8.4%` a `+61.1%`).

**Conclusión:** la simulación multi-misión aporta una verificación falsable valiosa: confirma cuantitativamente que la inflamación aguda y linfopenia observadas en 3 días en LEO **no** se explican por saturación de reparación de DSB ni apoptosis directa de células CD34+, sino por vías aún no integradas (microgravedad, estrés neuroendocrino/glucocorticoides, redistribución linfocitaria y estrés oxidativo/ROS), en completa concordancia con `MISSING_PATHWAYS_DIAGNOSTIC` de `arn_gemelo`.
