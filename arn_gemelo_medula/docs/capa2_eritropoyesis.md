# Módulo 5 de Capa 2 — Eritropoyesis, Volumen Plasmático y Hemólisis Espacial (`capa2/eritropoyesis.py`)

## 1. Justificación biológica
En la corrida previa con 4 vías acopladas a NF-κB, los 3 marcadores de serie roja del panel clínico armonizado LUNAR (`HEMOGLOBIN`, `HEMATOCRIT`, `RBC`) permanecían en `0,00%` porque ninguna vía inflamatoria ni de daño al ADN gobierna el desplazamiento agudo de fluidos ni la dinámica eritrocitaria en vuelos cortos de 3 días.

En vuelo espacial real (Alfrey et al., 1996; Leach et al., 1996; Trudel et al., 2022; Kunz et al., 2017), la serie roja responde mediante tres procesos acoplados:
1. **Desplazamiento cefálico de fluidos y contracción del volumen plasmático ($PV$):** durante las primeras 24–72 h en microgravedad el volumen plasmático se contrae entre un 10% y un 15%, generando hemoconcentración relativa in-flight y un rebote parcial por rehidratación en la transición hacia R+1.
2. **Supresión de eritropoyetina (EPO) y hemólisis/neocitólisis espacial:** la hemoconcentración suprime la secreción renal de EPO (~20–30%), mientras que la tasa de hemólisis aumenta ~54% en vuelo espacial (Trudel et al., 2022) junto con neocitólisis selectiva de eritrocitos jóvenes (Alfrey et al., 1996), reduciendo gradualmente la masa eritrocitaria circulante.
3. **Remodelación corpuscular (MCV/MCH):** la transición osmótica/hemolítica y de rehidratación en R+1 modifica ligeramente el volumen corpuscular medio (MCV) y la hemoglobina corpuscular media (MCH), respetando exactamente las identidades hematológicas $\text{Hct} \propto \text{RBC} \times \text{MCV}$ y $\text{Hb} \propto \text{RBC} \times \text{MCH}$.

## 2. Anclaje bibliográfico (DOIs verificados vía Crossref)
| Referencia | Revista / Año | DOI verificado | Uso en el módulo |
|---|---|---|---|
| Alfrey et al. | *J Appl Physiol*, 1996 | `10.1152/jappl.1996.81.1.98` | Contracción de $PV$, caída de EPO (-20% a -30%) y neocitólisis (`ANCLADO_PUBLICADO`). |
| Leach et al. | *J Appl Physiol*, 1996 | `10.1152/jappl.1996.81.1.105` | Regulación de compartimentos de fluidos y rehidratación post-vuelo (`ANCLADO_PUBLICADO`). |
| Trudel et al. | *Nature Medicine*, 2022 | `10.1038/s41591-021-01637-7` | Incremento de hemólisis espacial (~54%, factor `1.54`) y recambio eritrocitario basal (`ANCLADO_PUBLICADO`). |
| Kunz et al. | *BMC Hematology*, 2017 | `10.1186/s12878-017-0083-y` | Alteraciones de índices hematológicos (Hb, Hct, RBC, MCV/MCH) en vuelo espacial. |
| Overbey et al. | *Nature* (SOMA), 2024 | `10.1038/s41586-024-07639-y` | Datos clínicos de Inspiration4 (`C001`–`C004`) en R+1. |

> **Transparencia epistémica:** Los parámetros sin constante cinética horaria publicada específicamente para vuelos de 71 h (`pv_landing_residual_deficit`, `k_neocytolysis_per_h`, `mcv_shift_target_fraction`, `mch_shift_target_fraction`, `tau_corpuscular_h`) están marcados explícitamente como `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA` en `config_radiobiologia.json`.

## 3. Ecuaciones (sistema EDO integrado con `scipy.integrate.solve_ivp`, método BDF)
$$\frac{d(PV)}{dt} = \frac{PV_{\text{target}}(t) - PV}{\tau_{PV}(t)}$$
$$\frac{d(\text{EPO})}{dt} = \frac{\max\left(\text{EPO}_{\text{floor}},\; 1 - 2.2\max(0, PV^{-1}-1)\right) - \text{EPO}}{\tau_{\text{EPO}}}$$
$$\frac{d(M_{\text{RBC}})}{dt} = k_{\text{turn}}\,\text{EPO}\,(1 - A(t)) - \left(k_{\text{turn}}\,m_{\text{hem}} + k_{\text{neo}}\max(0, 1 - \text{EPO})\right) M_{\text{RBC}}$$
$$\frac{d(\text{MCV})}{dt} = \frac{1 + \Delta_{\text{MCV}} - \text{MCV}}{\tau_{\text{corp}}}, \qquad \frac{d(\text{MCH})}{dt} = \frac{1 + \Delta_{\text{MCH}} - \text{MCH}}{\tau_{\text{corp}}}$$
Factores observables en Capa 3:
$$f_{\text{RBC}}(t) = \frac{M_{\text{RBC}}(t)}{PV(t)}, \qquad f_{\text{Hct}}(t) = f_{\text{RBC}}(t)\cdot \text{MCV}(t), \qquad f_{\text{Hb}}(t) = f_{\text{RBC}}(t)\cdot \text{MCH}(t)$$

## 4. Validación contra datos reales de Inspiration4 (`OSD-569`, `C001`–`C004`, R+1 vs. prevuelo)
| Marcador | Simulado (71 h LEO) | Observado medio (`C001`–`C004`) | Sujetos en dirección observada | Coincidencia de dirección |
|---|---:|---:|---|---|
| `RBC` | **+2,29%** | **+1,91%** | 4/4 alza | **SÍ** |
| `HEMATOCRIT` | **-1,51%** | **-2,08%** | 4/4 baja | **SÍ** |
| `HEMOGLOBIN` | **-0,73%** | **-1,26%** | 3/4 baja | **SÍ** |

Variables intermedias fisiológicas en la corrida de 71 h: volumen plasmático mínimo in-flight **-11,72%** (rango Alfrey/Leach: -10% a -15%), EPO final **-21,11%** (rango Alfrey: -20% a -30%), masa eritrocitaria final **-1,82%**. Sin microgravedad (`microgravity_active=False`), los 3 marcadores permanecen exactamente en `0,00%`.
