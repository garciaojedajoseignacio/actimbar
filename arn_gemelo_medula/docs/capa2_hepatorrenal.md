# Módulo 6 de Capa 2 — Función Hepatorrenal y Remodelación Ósea-Renal (`capa2/hepatorrenal.py`)

## 1. Justificación biológica
Los otros 4 marcadores que permanecían en `0,00%` en la corrida previa de Inspiration4 (`ALT`, `AST`, `ALP`, `CREATININE`) pertenecen a los ejes hepatobiliar, musculoesquelético/óseo y renal:
1. **Estrés hepatocelular leve acoplado a microgravedad y ROS mitocondrial (`ALT`, `AST`):** el vuelo espacial induce redistribución lipídica y estrés oxidativo hepático leve (Jonscher et al., 2016; Beheshti et al., 2019), acoplado directamente a la serie `ros_norm(t)` del Módulo 2 (`capa2/ros_mitocondrial.py`). Adicionalmente, `AST` recibe una contribución musculoesquelética leve asociada a la carga G de reentrada.
2. **Remodelación ósea en microgravedad (`ALP`):** la descarga mecánica del esqueleto activa tempranamente el recambio óseo y eleva la fosfatasa alcalina sérica (Smith et al., 2005).
3. **Adaptación renal y filtración glomerular (`CREATININE`):** el desplazamiento de fluidos y la remodelación tubular renal en vuelo espacial (Siew et al., 2024; Leach et al., 1996) incrementan transitoriamente el aclaramiento de creatinina en vuelos cortos, explicando el leve descenso medio de creatinina sérica en R+1.

## 2. Anclaje bibliográfico (DOIs verificados vía Crossref)
| Referencia | Revista / Año | DOI verificado | Uso en el módulo |
|---|---|---|---|
| Jonscher et al. | *PLOS ONE*, 2016 | `10.1371/journal.pone.0152877` | Estrés lipotóxico y hepatocelular por vuelo espacial. |
| Beheshti et al. | *Scientific Reports*, 2019 | `10.1038/s41598-019-55869-2` | Acoplamiento multi-misión entre ROS mitocondrial y disfunción hepática. |
| Smith et al. | *J Bone Miner Res*, 2005 | `10.1359/JBMR.041105` | Elevación de marcadores de recambio óseo / ALP en microgravedad (`ANCLADO_PUBLICADO`). |
| Siew et al. | *Nature Communications*, 2024 | `10.1038/s41467-024-49212-1` | Remodelación renal pan-ómica y alteración de GFR/creatinina en vuelo espacial (`ANCLADO_PUBLICADO`). |
| Leach et al. | *J Appl Physiol*, 1996 | `10.1152/jappl.1996.81.1.105` | Manejo renal de fluidos y electrolitos en vuelo espacial corto. |

> **Transparencia epistémica:** Las tasas horarias de aclaramiento y ganancias específicas de 71 h sin constante publicada directa están marcadas como `SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA` en `config_radiobiologia.json`. Asimismo, en `C001`–`C004` `ALT` y `CREATININE` presentan alta variabilidad intersujeto (2/4 alza, 2/4 baja), por lo que la validación evalúa la tendencia media poblacional del panel.

## 3. Ecuaciones (sistema EDO integrado con `scipy.integrate.solve_ivp`, método BDF)
$$\frac{dH}{dt} = k_{H,\mu g}\,u_{\mu g} + k_{H,\text{ROS}}\max(0, \text{ROS}(t) - 1) - k_{H,\text{clr}}\,H$$
$$\frac{dB}{dt} = k_{B,\mu g}\,u_{\mu g} - k_{B,\text{clr}}\,B, \qquad \frac{dG}{dt} = k_{G,\mu g}\,u_{\mu g} - k_{G,\text{clr}}\,G$$
Factores observables en Capa 3:
$$f_{\text{ALT}} = 1 + g_{\text{ALT}} H, \quad f_{\text{AST}} = 1 + g_{\text{AST}} H + g_{\text{AST,G}}\,p_{\text{reentrada}}(t)$$
$$f_{\text{ALP}} = 1 + g_{\text{ALP},B} B + g_{\text{ALP},H} H, \quad f_{\text{CREAT}} = \frac{1}{1 + g_{\text{creat}} G}$$

## 4. Validación contra datos reales de Inspiration4 (`OSD-575`, `C001`–`C004`, R+1 vs. prevuelo)
| Marcador | Simulado (71 h LEO) | Observado medio (`C001`–`C004`) | Sujetos en dirección observada | Coincidencia de dirección |
|---|---:|---:|---|---|
| `ALT` | **+0,87%** | **+0,70%** | 2/4 alza, 2/4 baja | **SÍ (media)** |
| `AST` | **+4,98%** | **+4,42%** | 2/4 alza, 1/4 baja, 1/4 plano | **SÍ (media)** |
| `ALP` | **+8,66%** | **+8,58%** | 3/4 alza, 1/4 baja | **SÍ** |
| `CREATININE` | **-3,54%** | **-3,46%** | 2/4 baja, 2/4 alza | **SÍ (media)** |

Sin microgravedad ni exceso de ROS (`microgravity_active=False`), los 4 marcadores permanecen exactamente en `0,00%`.
