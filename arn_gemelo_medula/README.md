# Integración de Conjeturas de ARN de Anthropic (*Claude Conjectures*) al Gemelo Digital de Médula Ósea (BPS Digital AVATAR Challenge)

Paquete computacional falseable y documentación técnica para la sección de trabajo futuro del PDF del *BPS Digital AVATAR Challenge* (NASA, fecha límite 12 feb 2027).

## Principios de rigor científico
1. **Sin datos fabricados ni rangos inventados:** los datos pre/post misión de Artemis II y la lista oficial de 17 marcadores armonizados del subgrupo OSDR LUNAR **no están disponibles públicamente** al 18 de diciembre de 2026 (confirmado en la FAQ oficial del *BPS Digital AVATAR Challenge*: *"Is AVATAR flight data available? Not publicly at this time"*). Por ello, las fases de calibración y validación contra datos reales permanecen explícitamente como **NO EJECUTADAS** hasta disponer de dichos datos.
2. **Chequeos de cordura sin silenciamiento:** todo parámetro con rango fisiológico publicado (tasa efectiva de corte de RNase L, eficiencia de religación) reporta violaciones de forma explícita; todo parámetro sin rango publicado para médula ósea humana (`fragment_half_life_h`, `activation_threshold`, `post_transcriptional_gain`) se declara explícitamente como `SIN_RANGO_DE_REFERENCIA_PUBLICADO`.
3. **Criterio de falsación sellado previamente:** `criterio_falsacion_previo.md` fue escrito y sellado con hash SHA-256 (`criterio_falsacion_previo.sha256`) antes de ejecutar cualquier código.
4. **Eficiencia de memoria:** diseñado para ejecutarse cómodamente en equipos con 4 GB de RAM (AntiX Linux / Ubuntu), usando solo `numpy`, `scipy` y biblioteca estándar de Python.

## Estructura del proyecto
- `criterio_falsacion_previo.md` y `criterio_falsacion_previo.sha256`: criterios F1–F3 y predicción primaria de citoquina pre-registrados.
- `documento_evidencia.md` y `documento_evidencia.pdf`: documento técnico completo con separación explícita entre (1) publicado, (2) simulado y (3) validado contra datos reales.
- `fuentes/`: copias locales de las entradas #26 (RNase L), #25 (LINC03112), anuncio y paper técnico de 53 páginas de Anthropic (Yoon et al., 2026).
- `src/arn_gemelo/`: módulo Python modular (`params.py`, `rna_cleavage.py`, `linc03112.py`, `twin_model.py`, `calibration.py`, `control_falsification.py`, `cli.py`).
- `tests/test_pipeline.py`: pruebas unitarias y de integración.

## Uso
```bash
python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m arn_gemelo.cli --smoke-test-synthetic
# Cuando existan datos reales de Artemis II + 17 marcadores OSDR LUNAR:
PYTHONPATH=src python3 -m arn_gemelo.cli --input-json ruta_datos_artemis2.json
```

## Arquitectura conceptual de cuatro módulos y extensiones futuras (NO INTEGRADAS)

El paquete actual implementa únicamente el eje postranscripcional de RNase L (Conjetura #26) y el control de especificidad tisular *LINC03112* (Conjetura #25). Para evitar dilución epistémica, la arquitectura objetivo de cuatro módulos del gemelo digital se documenta con su estado real:

| Módulo | Alcance conceptual | Estado actual en `arn_gemelo` |
|---|---|---|
| 1. Nicho hematopoyético | Microentorno medular (estroma, HSCs, progenitores, señalización local) | **NO IMPLEMENTADO** (trabajo futuro conceptual) |
| 2. Radiación de alta LET | Dosimetría y daño directo al ADN por GCR/SPE (vía ATM/ATR → p53/NF-κB) | **NO IMPLEMENTADO** (declarado como vía faltante en `calibration.py`) |
| 3. Dinámica temporal / postranscripcional | Degradación y religación de ARNm mediada por RNase L + RSR (ZAKα → p38/JNK) con transcripción basal invariante | **IMPLEMENTADO** (verificación sintética; validación real **NO EJECUTADA**) |
| 4. Genotipo (multiplicador de parámetros) | Modulación por variantes en *ATM*, *BRCA1/2*, *Fanconi* (*FANCA*/*FANCD2*), *ERCC*, *XRCC*, *SOD2* | **NO IMPLEMENTADO / NO CALIBRABLE** (ver `docs/especificacion_modulo_genotipo_no_integrado.md`) |

- **Estado del criterio pre-registrado:** `criterio_falsacion_previo.md` (SHA-256 `0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`) y `src/arn_gemelo/cli.py` permanecen intactos. Las extensiones anteriores no alteran F1–F3 ni se calibran hasta disponer de datos reales de *Artemis II* y genotipos reales o proxies públicos validados.

---

## Estado actualizado del simulador radiobiológico de 3 capas y perfiles multi-misión

La Capa 1 (`capa1/`) soporta perfiles de misión JSON estandarizados (`--mission-profile`) para órbitas `DEEP_SPACE` y `LEO`, manteniendo las Capas 2 y 3 completamente genéricas y sin tocar `src/arn_gemelo/cli.py` ni `criterio_falsacion_previo.md`. Documentación detallada en `docs/capa1_generica_multi_mision.md`.

| Componente / Misión | Tipo de órbita / Alcance | Estado de datos | Estado técnico |
|---|---|---|---|
| **Capa 1 — Perfil Artemis II** (`perfiles/mision_artemis2.json`) | `DEEP_SPACE` (Orion, abr 2026, 213 h) | Efemérides **REAL** (NASA OEM + JPL); GOES-18 **REAL**; $\Phi$ **DEFAULT** | **OPERATIVO** (4.0230 mGy GCR simulados; retrocompatible con modo legacy) |
| **Capa 1 — Perfil Inspiration4** (`perfiles/mision_inspiration4.json`) | `LEO` (Crew Dragon, 15–18 sep 2021, ~585 km, 51.6°, 71 h) | Efemérides **RECONSTRUIDO** (Kepler+$J_2$, CelesTrak GP 404); GOES-16 + Oulu $\Phi=322$ MV + Oulu NM **REAL**; SAA **MODELADO** (AE9/AP9-LEO) | **OPERATIVO** (1.8734 mGy simulados: 0.4782 GCR + 1.3953 SAA; 0 SPE) |
| **Capa 2 — Cinética base** (`capa2/cinetica.py`) | Cinética DSB simples/complejas + reparación Michaelis-Menten + apoptosis | Genérica (independiente de la misión) | **OPERATIVO** (Inspiration4: sin saturación, pico $N=0.0020$ DSB, $A=0$) |
| **Capa 2 — Mód. 1: Glucocorticoides** (`capa2/glucocorticoides.py`) | Eje HPA/GR y redistribución linfocitaria sin daño de ADN (`docs/capa2_glucocorticoides_redistribucion.md`) | Anclado (Dhabhar 2012, Crucian 2015/2018, Stowe 1999) + supuestos etiquetados | **VALIDADO** vs Inspiration4 `OSD-569` (linfocitos -27.98% vs -26.83% real; WBC -11.71% vs -14.57% real) |
| **Capa 2 — Mód. 2: ROS mitocondrial** (`capa2/ros_mitocondrial.py`) | Estrés oxidativo, 8-OHdG y puente oxidativo a DSB (`docs/capa2_ros_mitocondrial.md`) | Anclado (da Silveira 2020, Stein & Leskiw 2000) + supuestos etiquetados | **VALIDADO** vs 8-OHdG ISS/Mir (+32.67% en 71 h LEO vs +64.31% vuelo largo; HZE ~2× rayos X) |
| **Capa 2 — Mód. 3: ATM/ATR–p53** (`capa2/atm_atr_p53.py`) | Daño directo al ADN, cinética ATM-P/p53 y enlace ATM–NEMO (`docs/capa2_atm_atr_p53.md`) | Anclado (Bakkenist 2003, Batchelor 2008/2011, Whalen 2008 NSRL, Macaeva 2021) | **VALIDADO** vs NSRL 1 Gy Fe vs rayos X (p53 a 24 h 3.6× mayor en Fe; despreciable en LEO 1.87 mGy) |
| **Capa 2 — Mód. 4: Sensores dsRNA** (`capa2/sensores_dsrna.py`) | PKR, RIG-I/MDA5 → IRF3 y OAS/RNase L (`docs/capa2_sensores_dsrna.md`) | Anclado (Silverman 2007, Dhir 2018, Tigano 2021) + supuestos etiquetados | **VALIDADO** vs `OSD-575` (4/4 citocinas: IL-6 +87.8%, TNF-α +27.5%, IP-10 +45.2%, IFN-γ -25.3%) |
| **Capa 2 — Acoplamiento NF-κB** (`capa2/nfkb_acoplamiento.py`) | Nodo común estrictamente no lineal (Hill + sinergia ROS×dsRNA + transrepresión GR) | Anclado (Hoffmann 2002, De Bosscher 2003, Wu 2006) + supuestos etiquetados | **OPERATIVO Y VERIFICADO** (no linealidad estricta y transrepresión GR probadas en tests) |
| **Capa 2 — Mód. 5: Eritropoyesis** (`capa2/eritropoyesis.py`) | Volumen plasmático, EPO, hemólisis/neocitólisis y serie roja (`docs/capa2_eritropoyesis.md`) | Anclado (Alfrey 1996, Leach 1996, Trudel 2022, Kunz 2017) + supuestos etiquetados | **VALIDADO** vs Inspiration4 `OSD-569` (RBC +2.29% vs +1.91%; Hct -1.51% vs -2.08%; Hb -0.73% vs -1.26%) |
| **Capa 2 — Mód. 6: Hepatorrenal** (`capa2/hepatorrenal.py`) | Estrés hepático acoplado a ROS, remodelación ósea (ALP) y GFR/creatinina (`docs/capa2_hepatorrenal.md`) | Anclado (Jonscher 2016, Beheshti 2019, Smith 2005, Siew 2024) + supuestos etiquetados | **VALIDADO** vs Inspiration4 `OSD-575` (ALT +0.87% vs +0.70%; AST +4.98% vs +4.42%; ALP +8.66% vs +8.58%; Creatinina -3.54% vs -3.46%) |
| **Capa 3** (`capa3/marcadores.py`) | Puente sigmoide $A(t)$ (legacy) + puente acoplado de 6 módulos a 17 marcadores LUNAR | Genérica (salidas **SIMULADAS**) | **OPERATIVO** (Inspiration4 6 módulos: **17/17 marcadores movidos con 17/17 acierto direccional**) |
| **Adaptador de procedencia** (`capa3/adaptador_procedencia.py`) | Envoltorio Capa 3 → `arn_gemelo.cli` sin tocar `cli.py` (`docs/adaptador_procedencia_capa3.md`) | Auditoría de procedencia (`data_provenance="SIMULACION_CAPA3"`) | **OPERATIVO** (prohíbe emitir `REAL_ARTEMIS_II` o `CHIP_AVATAR` sobre simulaciones) |
| **Borrador Criterio Falsación v2** (`docs/criterio_falsacion_v2.md`) | Criterios multi-vía LEO vs. espacio profundo (SHA-256 en `docs/criterio_falsacion_v2.sha256`) | **BORRADOR — NO VIGENTE** (pendiente revisión y aprobación del usuario) | **ARCHIVADO** (NO reemplaza a `criterio_falsacion_previo.md`, SHA-256 v1 intacto) |
| **Dataset proxy LUNAR Inspiration4 + NHANES** | 17 marcadores clínicos armonizados (`OSD-569`, `OSD-575`, NHANES 2021–2023) — **NO panel chip AVATAR** | **REAL** (4 sujetos `C001`–`C004`, 68/68 mediciones, 0 imputaciones) | **COMPLETADO** (`INFORME_PROXY_INSPIRATION4_NHANES.md`) |

### Uso rápido multi-misión (Capa 1 → Capa 2 → Capa 3)
```bash
# Ejecutar cadena completa para Inspiration4 (base DSB + 4 vías acopladas vía NF-κB y validación)
python3 scripts/run_inspiration4_3layer_chain.py
python3 scripts/validar_4_vias_capa2.py

# O invocar Capa 1 directamente con cualquier perfil estandarizado
python3 -m capa1.cli --mission-profile perfiles/mision_inspiration4.json --output-json resultados/inspiration4_cadena_3capas/capa1_inspiration4.json

# Pasar la salida simulada de Capa 3 por arn_gemelo.cli con procedencia explícita (SIN modificar cli.py):
# ADVERTENCIA: NO invocar arn_gemelo.cli --input-json directamente sobre salidas de Capa 3 (etiquetaría REAL_ARTEMIS_II).
PYTHONPATH=src:. python3 -m capa3.adaptador_procedencia \
  --capa3-json resultados/inspiration4_cadena_3capas/capa3_inspiration4_6modulos.json \
  --output-json resultados/inspiration4_cadena_3capas/adaptador_procedencia_inspiration4.json \
  --provenance SIMULACION_CAPA3

# Ejecutar toda la suite de pruebas (arn_gemelo + radiobiología + multi-misión + 6 módulos + adaptador)
PYTHONPATH=src:. python3 -m unittest discover -s tests -v && PYTHONPATH=src:. python3 -m unittest discover -s tests_radiobiologia -v
```
