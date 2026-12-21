# Capa 2 — Módulo 1: Glucocorticoides y Redistribución Linfocitaria (`capa2/glucocorticoides.py`)

**Etiqueta epistémica:** `SIMULACION_DOSIS_LEO_RECONSTRUIDA_4_VIAS_ACOPLADAS_NFKB_INSPIRATION4__NO_ES_PREDICCION_ARTEMIS_II_NI_CHIP_AVATAR`

## 1. Justificación biológica

Durante vuelos espaciales cortos y prolongados (Transbordador, ISS e Inspiration4), los astronautas presentan una **linfopenia aguda** y una **caída neta del recuento leucocitario total (WBC)** al retorno ($R+1$), incluso bajo dosis de radiación ionizante muy bajas (~1.87 mGy en LEO en 71 h) que no generan saturación de reparación de DSB ni apoptosis medular ($A(t) \approx 0$).

El mecanismo fisiológico clásico es la activación del eje hipotálamo-hipófisis-adrenal (HPA) y la elevación de **cortisol/glucocorticoides**, que al ocupar el receptor de glucocorticoides (**GR**) induce la **redistribución reversible de linfocitos** desde la sangre periférica hacia compartimentos tisulares (médula ósea y órganos linfoides secundarios), sin requerir daño de ADN. Paralelamente, la activación de GR estimula la gluconeogénesis hepática (elevación de `GLUCOSE`), suprime la respuesta Th1 (`IFN-γ`) y ejerce **transrepresión no lineal sobre NF-κB**.

## 2. Anclaje bibliográfico (DOIs verificados) y estatus epistémico

| Referencia | DOI verificado | Aporte al módulo |
|---|---|---|
| Dhabhar et al. (2012) *Psychoneuroendocrinology* | `10.1016/j.psyneuen.2012.05.008` | Redistribución reversible de linfocitos por estrés/glucocorticoides en escala de horas |
| Crucian et al. (2015) *npj Microgravity* | `10.1038/npjmgrav.2015.13` | Redistribución leucocitaria y reducción persistente de IFN-γ en 23 astronautas de la ISS |
| Crucian et al. (2018) *Front Immunol* | `10.3389/fimmu.2018.01437` | Desregulación inmune y estrés neuroendocrino en vuelo espacial |
| Stowe et al. (1999) *J Leukoc Biol* | `10.1002/jlb.65.2.179` | Elevación de cortisol urinario y catecolaminas al aterrizaje en vuelos cortos (8–15 días) |
| De Bosscher et al. (2003) *Endocr Rev* | `10.1210/er.2002-0006` | Homodimerización de GR ($n_{GR}=2$) y transrepresión no lineal GR ⊣ NF-κB |
| Overbey et al. (2024) *Nature* (SOMA) / Kim et al. (2024) *Nat Commun* | `10.1038/s41586-024-07639-y` / `10.1038/s41467-024-49211-2` | Cohortes Inspiration4 (`OSD-569` / `OSD-575`) |

- **Parámetros `ANCLADO_PUBLICADO` en `config_radiobiologia.json`:** `cortisol_basal_norm = 1.0`, `gr_hill_n = 2.0`, `wbc_lymphocyte_fraction_basal = 0.356` y `wbc_neutrophil_fraction_basal = 0.511` (promedios prevuelo reales de `OSD-569`).
- **Parámetros `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA`:** `cortisol_flight_target_norm`, `cortisol_reentry_boost_norm`, `tau_cortisol_h`, `gr_kd_norm`, `alpha_lymphocyte_redistribution_max`, `k_half_lymphocyte_gr`, `beta_neutrophil_demargination`, `gamma_gluconeogenesis_gr`, `gamma_ifng_th1_suppression`.

## 3. Ecuaciones y acoplamiento no lineal con NF-κB

$$\frac{dG}{dt} = \frac{G_{\text{target}}(t) - G}{\tau_G}, \qquad GR(t) = \frac{G(t)^{n_{GR}}}{K_{GR}^{n_{GR}} + G(t)^{n_{GR}}}, \qquad \Delta GR(t) = \max(0, GR(t) - GR_{\text{basal}})$$

$$f_{\text{lymph}}(t) = 1 - \alpha_{\text{lymph}} \frac{\Delta GR(t)}{K_{\text{lymph}} + \Delta GR(t)}$$

$$f_{\text{WBC}}(t) = w_L f_{\text{lymph}}(t) + w_N f_{\text{neut}}(t) + (1 - w_L - w_N) f_{\text{otros}}(t)$$

En el nodo común (`capa2/nfkb_acoplamiento.py`), $\Delta GR(t)$ **NO se suma linealmente**: atenúa la señal entrante sobre IKK mediante un denominador divisivo $(1 + \kappa_{GR} \Delta GR)$ y promueve la resíntesis de $\text{I}\kappa\text{B}\alpha$ ($+ k_{\text{syn,GR}} \Delta GR$), reproduciendo la transrepresión glucocorticoidea de NF-κB.

## 4. Resultado de validación (Inspiration4 `OSD-569`, `C001`–`C004`, con radiación = 0)

Ejecutando `run_glucocorticoid_pathway` con `radiation_scale = 0.0` (cero daño de ADN):

| Marcador | Predicción modelo (sin daño ADN) | Observado real Inspiration4 (media `C001`–`C004`) | Rango real observado | Dirección |
|---|---:|---:|---:|---|
| `LYMPHOCYTES_ABS` | **-27.98%** | **-26.83%** (3/4 baja) | [-48.13%, +1.88%] | Coincide |
| `WBC` | **-11.71%** | **-14.57%** (4/4 baja) | [-26.83%, -1.62%] | Coincide |
| `GLUCOSE` | **+25.17%** | **+24.06%** (4/4 alza) | [+13.70%, +44.39%] | Coincide |

**Conclusión:** el módulo explica cuantitativamente la linfopenia clásica y la caída neta de WBC de Inspiration4 sin invocar daño de ADN ni apoptosis medular.
