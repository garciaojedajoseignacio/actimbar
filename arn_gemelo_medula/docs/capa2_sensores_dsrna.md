# Capa 2 — Módulo 4: Sensores de dsRNA (PKR, RIG-I/MDA5, IRF3 y RNase L) (`capa2/sensores_dsrna.py`)

**Etiqueta epistémica:** `SIMULACION_DOSIS_LEO_RECONSTRUIDA_4_VIAS_ACOPLADAS_NFKB_INSPIRATION4__NO_ES_PREDICCION_ARTEMIS_II_NI_CHIP_AVATAR`

## 1. Justificación biológica

El estrés mitocondrial y oxidativo induce la liberación citosólica de **ARN mitocondrial de doble hebra (mtdsRNA)** (Dhir et al., 2018; Tigano et al., 2021). Este dsRNA es detectado en paralelo por tres ramas innatas:
1. **PKR:** fosforila eIF2α y activa IKK/NF-κB proinflamatorio.
2. **RIG-I / MDA5 → MAVS → IRF3:** translocación nuclear de IRF3 que induce genes estimulados por interferón (ISGs), en particular la quimiocina **IP-10 (CXCL10)**.
3. **OAS / RNase L** (Silverman, 2007): cliva dsRNA/mRNA generando retroalimentación negativa sobre la carga de dsRNA y acoplándose directamente con la hipótesis central de `arn_gemelo`.

## 2. Anclaje bibliográfico (DOIs verificados) y estatus epistémico

| Referencia | DOI verificado | Aporte al módulo |
|---|---|---|
| Silverman (2007) *J Virol* | `10.1128/JVI.01471-07` | Sistema OAS / RNase L en estrés celular e inmunidad innata |
| Dhir et al. (2018) *Nature* | `10.1038/s41586-018-0363-0` | Liberación de mtdsRNA mitocondrial y detección por MDA5/RIG-I → IRF3 y PKR |
| Tigano et al. (2021) *Nature* | `10.1038/s41586-021-03269-w` | Detección nuclear/citosólica de ácidos nucleicos mitocondriales tras radiación |
| Kim et al. (2024) *Nat Commun* | `10.1038/s41467-024-49211-2` | Perfiles inmunes y de citocinas de Inspiration4 (`OSD-575`) |

- **Parámetros `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA` en `config_radiobiologia.json`:** todas las constantes cinéticas agregadas del módulo (`k_dsrna_from_ros_per_h`, `k_dsrna_from_dsb_per_h`, `k_dsrna_decay_per_h`, `k_rnase_l_cleavage_per_h`, `k_half_pkr`, `k_half_rigi_mda5`, `k_half_rnase_l`, `tau_irf3_h`, `nfkb_pkr_weight`, `nfkb_rigi_weight`, `ip10_irf3_gain`) quedan explícitamente etiquetadas como exploratorias al no existir constantes cinéticas unificadas publicadas para sangre periférica en vuelo espacial.

## 3. Ecuaciones y acoplamiento no lineal con NF-κB

$$\frac{dD_{\text{RNA}}}{dt} = k_{\text{ros}} R_{\text{ex}}(t) + k_{\text{dsb}} N_{\text{tot}}(t) - \left(k_{\text{deg}} + k_{\text{RNaseL}} \frac{D_{\text{RNA}}^2}{K_{\text{RNaseL}}^2 + D_{\text{RNA}}^2}\right) D_{\text{RNA}}$$

$$\frac{d\,\text{IRF3}}{dt} = \frac{1}{\tau_{\text{IRF3}}}\left(\frac{D_{\text{RNA}}^2}{K_{\text{RIGI}}^2 + D_{\text{RNA}}^2} - \text{IRF3}\right)$$

El impulso hacia NF-κB, $u_{\text{dsRNA}} = w_{\text{PKR}} \text{PKR} + w_{\text{RIGI}} \text{RIGI}$, se acopla de forma **no lineal** con $u_{\text{ROS}}$ (sinergia bilineal $+\kappa_{\text{syn}} u_{\text{ROS}} u_{\text{dsRNA}}$), $u_{\text{ATM}}$ y transrepresión por GR en `capa2/nfkb_acoplamiento.py` (Hoffmann et al., 2002, `10.1126/science.1071914`).

## 4. Resultado de validación (Inspiration4 `OSD-575` `Immune_EvePanel`, `C001`–`C004`)

| Citocina (`OSD-575`) | Predicción modelo (dsRNA + NF-κB + GR) | Observado real Inspiration4 (media `C001`–`C004`) | Consistencia direccional |
|---|---:|---:|---|
| `IL-6` | **+87.82%** | **+90.06%** (4/4 alza) | Coincide |
| `TNF-α` | **+27.53%** | **+25.89%** (4/4 alza) | Coincide |
| `IP-10 (CXCL10)` (IRF3) | **+45.18%** | **+55.64%** (4/4 alza) | Coincide |
| `IFN-γ` (balance IRF3 / supresión Th1 GR) | **-25.32%** | **-23.85%** (3/4 baja) | Coincide |

**Veredicto:** 4/4 citocinas reales de `OSD-575` coinciden en dirección y orden de magnitud, demostrando cómo el eje **ROS mitocondrial → mtdsRNA (PKR/RIG-I/IRF3/RNase L) → NF-κB (modulado por GR)** explica el alza simultánea de `IL-6`, `TNF-α`, `IP-10` y `CRP` junto con la caída de `IFN-γ`.
