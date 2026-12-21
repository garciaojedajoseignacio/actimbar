# Capa 2 — Módulo 2: ROS Mitocondrial y Estrés Oxidativo (`capa2/ros_mitocondrial.py`)

**Etiqueta epistémica:** `SIMULACION_DOSIS_LEO_RECONSTRUIDA_4_VIAS_ACOPLADAS_NFKB_INSPIRATION4__NO_ES_PREDICCION_ARTEMIS_II_NI_CHIP_AVATAR`

## 1. Justificación biológica

El análisis multi-ómico de astronautas de la ISS y NASA GeneLab identificó el **estrés mitocondrial y la generación de especies reactivas de oxígeno (ROS)** como nodo central de la respuesta al vuelo espacial (da Silveira et al., 2020). Las ROS mitocondriales surgen tanto de la radiación ionizante (amplificada por partículas de alto LET / HZE) como del desacoplamiento mitocondrial en microgravedad y de la retroalimentación desde roturas DSB nucleares. Las ROS oxidan el ADN generando **8-OHdG** (marcador urinario clásico medido en astronautas), contribuyen con una tasa secundaria de roturas oxidativas y activan **IKK/NF-κB** y la liberación de **mtdsRNA** (acoplando con el Módulo 4).

## 2. Anclaje bibliográfico (DOIs verificados) y estatus epistémico

| Referencia | DOI verificado | Aporte al módulo |
|---|---|---|
| da Silveira et al. (2020) *Cell* | `10.1016/j.cell.2020.11.002` | Estrés mitocondrial y ROS como eje central multi-ómico en vuelo espacial |
| Stein & Leskiw (2000) *Am J Physiol Endocrinol Metab* | `10.1152/ajpendo.2000.278.3.E375` | Medición real en astronautas de 8-OHdG urinario: **269 ± 84** prevuelo → **442 ± 180 ng·kg⁻¹·día⁻¹** postvuelo (**+64.3%**, $p < 0.05$) |
| Stein (2002) *Nutrition* | `10.1016/s0899-9007(02)00938-3` | Revisión de estrés oxidativo y pérdida de defensas antioxidantes en vuelo espacial |
| Tigano et al. (2021) *Nature* | `10.1038/s41586-021-03269-w` | Estrés mitocondrial inducido por radiación y señalización inmune |

- **Parámetros `ANCLADO_PUBLICADO` en `config_radiobiologia.json`:** `ros_basal_norm = 1.0`, `ohdg_8_baseline_ng_kg_day = 269.0`, `ohdg_8_postflight_published_ng_kg_day = 442.0` (Stein & Leskiw 2000).
- **Parámetros `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA`:** `k_rad_ros_per_mgy`, `hze_let_ros_amplification`, `k_microgravity_ros_per_h`, `k_dsb_to_ros_per_h`, `v_max_antioxidant_per_h`, `k_m_antioxidant`, `ohdg_8_sensitivity_per_ros_excess`, `ros_to_secondary_dsb_rate`, `nfkb_ros_weight`.

## 3. Ecuaciones y acoplamiento no lineal con NF-κB

$$\frac{dR_{\text{ex}}}{dt} = k_{\text{rad}} D_{\text{eff}}(t) + k_{\mu g} u_{\mu g}(t) + k_{\text{dsb}} N_{\text{tot}}(t) - \frac{V_{\text{antiox}} R_{\text{ex}}}{K_{\text{antiox}} + R_{\text{ex}}}$$

donde $D_{\text{eff}}(t) = \dot{D}(t)\left[1 + (\alpha_{\text{HZE}} - 1) f_{\text{complex}}(t)\right]$ amplifica la producción de ROS en radiación de alto LET (HZE). A partir del exceso $R_{\text{ex}}(t)$:

- $\text{8-OHdG}(t) = 269.0 \cdot (1 + s_{\text{8OHdG}} R_{\text{ex}}(t))\;\text{ng}\cdot\text{kg}^{-1}\cdot\text{d}^{-1}$
- $\phi_{\text{ROS}\to\text{DSB}}(t) = k_{\text{sec}} R_{\text{ex}}(t)$ (puente oxidativo hacia el daño de ADN)
- En `capa2/nfkb_acoplamiento.py`, el impulso $u_{\text{ROS}} = w_{\text{ROS}} R_{\text{ex}}$ entra con **sinergia bilineal** ($\kappa_{\text{syn}} u_{\text{ROS}} u_{\text{dsRNA}}$) y saturación de Hill sobre IKK.

## 4. Resultado de validación (Stein & Leskiw 2000 + contraste HZE vs rayos X)

- **Vuelo LEO corto (Inspiration4, 71 h):** 8-OHdG simulado sube de `269.0` a **`356.87 ng/kg/día` (+32.67%)**, en la misma dirección y ~51% de la amplitud del incremento publicado para vuelos prolongados de 4–9 meses en Mir/ISS (**`442.0 ng/kg/día`**, **+64.31%**, Stein & Leskiw 2000).
- **Exposición aguda 1 Gy HZE (`56Fe`, alto LET) vs rayos X (bajo LET):** el pico de ROS normalizado alcanza **`310.74x`** bajo iones Fe frente a **`156.46x`** bajo rayos X (~2.0× mayor estrés oxidativo por alto LET), reproduciendo cualitativamente el exceso oxidativo persistente de partículas HZE.
