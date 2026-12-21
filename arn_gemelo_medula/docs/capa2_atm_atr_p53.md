# Capa 2 — Módulo 3: Vía de Daño Directo al ADN ATM/ATR–p53 (`capa2/atm_atr_p53.py`)

**Etiqueta epistémica:** `SIMULACION_DOSIS_LEO_RECONSTRUIDA_4_VIAS_ACOPLADAS_NFKB_INSPIRATION4__NO_ES_PREDICCION_ARTEMIS_II_NI_CHIP_AVATAR`

## 1. Justificación biológica

Ante roturas de doble hebra (DSB) generadas directamente por radiación ionizante, la quinasa **ATM** sufre autofosforilación intermolecular rápida en **Ser1981** (escala de minutos, mitad de activación ~0.5 Gy; Bakkenist & Kastan, 2003), mientras las roturas complejas resecadas de alto LET activan de forma sostenida a **ATR**. Ambas quinasas estabilizan **p53** (en bucle negativo con **MDM2** y Wip1, produciendo pulsos de ~5.5 h tras rayos X y activación prolongada/amplificada a 24 h tras iones pesados Fe/C en Brookhaven NSRL) y activan **IKK/NF-κB** a través de la vía **ATM–NEMO** (Wu et al., 2006).

## 2. Anclaje bibliográfico (DOIs verificados) y estatus epistémico

| Referencia | DOI verificado | Aporte al módulo |
|---|---|---|
| Bakkenist & Kastan (2003) *Nature* | `10.1038/nature01368` | Autofosforilación rápida de ATM (Ser1981) con $D_{1/2} \approx 0.5$ Gy (~15 DSB) |
| Batchelor et al. (2008) *Mol Cell* | `10.1016/j.molcel.2008.03.016` | Bucle ATM/Wip1/MDM2 y pulsos de p53 (~5.5 h) |
| Batchelor et al. (2011) *Mol Syst Biol* | `10.1038/msb.2011.20` | Dinámica diferencial ATM (pulsátil) vs ATR (sostenida) de p53 |
| Whalen et al. (2008) *Radiat Res* (Brookhaven NSRL) | `10.1667/RR1354.1` | Rayos X vs iones `56Fe` en NSRL: mayor persistencia $\gamma$-H2AX pero menor pico inicial de sustratos ATM en Fe |
| Macaeva et al. (2021) *Front Oncol* | `10.3389/fonc.2021.768493` | 1 Gy de iones C/Fe vs rayos X en PBMCs humanas: señalización p53 prolongada y amplificada a 24 h |
| Wu et al. (2006) *Science* | `10.1126/science.1121513` | Enlace molecular ATM–NEMO hacia IKK/NF-κB |

- **Parámetros `ANCLADO_PUBLICADO` en `config_radiobiologia.json`:** `k_atm_on_per_h = 3.5`, `k_atm_off_per_h = 0.55`, `k_half_atm_dsb = 15.0`.
- **Parámetros `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA`:** `atm_hill_n`, `complex_dsb_atm_weight`, `complex_dsb_atr_weight`, `k_atr_on_per_h`, `k_atr_off_per_h`, `k_p53_prod_per_h`, `k_p53_deg0_per_h`, `k_p53_deg_mdm2_per_h`, `k_mdm2_prod_per_h`, `k_mdm2_deg_per_h`, `nfkb_atm_nemo_weight`.

## 3. Ecuaciones y acoplamiento no lineal con NF-κB

$$\frac{dA_{\text{ATM}}}{dt} = k_{\text{on}} \frac{N_{\text{eff,ATM}}^{n_a}}{K_{\text{ATM}}^{n_a} + N_{\text{eff,ATM}}^{n_a}}(1 - A_{\text{ATM}}) - k_{\text{off}}(1 + 0.35\,p53) A_{\text{ATM}}$$

$$\frac{dA_{\text{ATR}}}{dt} = k_{\text{atr,on}} \frac{N_{\text{eff,ATR}}^{n_a}}{K_{\text{ATM}}^{n_a} + N_{\text{eff,ATR}}^{n_a}}(1 - A_{\text{ATR}}) - k_{\text{atr,off}} A_{\text{ATR}}$$

$$\frac{d\,p53}{dt} = k_{p53,\text{prod}}(A_{\text{ATM}} + 1.35 A_{\text{ATR}}) - (k_{p53,\text{deg0}} + k_{\text{mdm2}} M)\,p53, \qquad \frac{dM}{dt} = k_{M,\text{prod}}\,p53 - k_{M,\text{deg}} M$$

La señal genotóxica $u_{\text{ATM}} = w_{\text{NEMO}}(A_{\text{ATM}} + 0.5 A_{\text{ATR}})$ converge sobre el nodo no lineal IKK/NF-κB junto con ROS, dsRNA y transrepresión GR.

## 4. Resultado de validación (Radioterapia 1 Gy rayos X vs Brookhaven NSRL 1 Gy `56Fe` vs Inspiration4 LEO)

| Escenario | Pico `ATM-P (Ser1981)` | Tiempo pico ATM | `p53` a las 24 h | DSB residual 24 h | Consistencia |
|---|---:|---:|---:|---:|---|
| 1 Gy Rayos X (bajo LET) | **0.7734** | **1.25 h** | **0.0780** | 0.0000 | Activación rápida < 1.5 h (Bakkenist 2003) |
| 1 Gy `56Fe` (NSRL, alto LET) | **0.7697** | — | **0.2819** (**3.6× rayos X**) | **0.0063** | Menor pico ATM inicial (Whalen 2008) + p53 prolongado a 24 h (Macaeva 2021) |
| Inspiration4 LEO (1.87 mGy, 71 h) | **3.0×10⁻⁶** | — | **5.3×10⁻⁵** | ~0.0000 | Confirma que ATM/p53 no gobierna la inflamación aguda en LEO corto |
