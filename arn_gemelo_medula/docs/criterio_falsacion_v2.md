# BORRADOR — Criterio de Falsación Versión 2 (Arquitectura Multi-Vía de 3 Capas)

> **ESTADO: BORRADOR PARA REVISIÓN Y APROBACIÓN DEL USUARIO — NO VIGENTE.**
> Este documento **NO reemplaza** a `criterio_falsacion_previo.md` (Versión 1 vigente, SHA-256: `0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`). El usuario deberá revisarlo y aprobarlo explícitamente antes de fijarlo como criterio operativo.
> **Restricción cumplida:** Ningún parámetro ni umbral de este borrador ha sido calibrado con datos de Artemis II.

- **Proyecto:** Gemelo digital radiobiológico y fisiológico de médula ósea (`arn_gemelo_medula`, BPS Digital AVATAR / OSDR LUNAR)
- **Investigador:** José Ignacio García Ojeda (Actimbar SpA, Osorno, Chile)
- **Fecha de redacción del borrador:** 2026-12-21 (America/Santiago, UTC-3)
- **Criterio v1 vigente de referencia:** `criterio_falsacion_previo.md` (SHA-256: `0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`)

---

## 1. Qué cambió respecto a la Versión 1

La Versión 1 evaluaba exclusivamente una hipótesis monocausal y estrictamente postranscripcional ($H_1$: activación de RNase L $\rightarrow$ corte en `UU`/`UA` y religación/traducción no canónica sin cambios transcripcionales) sobre un panel entonces no publicado de 17 marcadores.

La Versión 2 extiende el alcance a la **arquitectura multi-vía de 3 capas** actualmente implementada en el repositorio:

| Componente | Versión 1 (vigente) | Versión 2 (borrador multi-vía) |
|---|---|---|
| **Capa 1 (Entorno radiológico)** | No desacoplada por misión | **Multi-misión estandarizada** (`capa1/perfil_mision.py`): soporta órbita LEO (Inspiration4, 71 h, GCR Badhwar-O'Neill + protones atrapados SAA) y espacio profundo (Artemis II, ~10 días, GCR + SPE). |
| **Capa 2 (Vías celulares/fisiológicas)** | Solo RNase L postranscripcional + cinética base DSB/apoptosis | **6 módulos independientes** acoplados de forma **no lineal**: (1) Glucocorticoides y redistribución linfocitaria, (2) ROS mitocondrial y 8-OHdG, (3) Daño directo al ADN ATM/ATR–p53, (4) Sensores de dsRNA (PKR, RIG-I/MDA5, IRF3, RNase L), acoplados a través del **nodo común NF-κB** (Hill + sinergia ROS×dsRNA + transrepresión GR), más (5) **Eritropoyesis / volumen plasmático / hemólisis** y (6) **Función hepatorrenal y remodelación ósea-renal**. |
| **Capa 3 y procedencia** | Salida única de `arn_gemelo.cli` (`REAL_ARTEMIS_II` fijo) | Puente a 17 marcadores clínicos LUNAR + **adaptador de procedencia** (`capa3/adaptador_procedencia.py`) que impone `data_provenance="SIMULACION_CAPA3"` sin tocar `cli.py`. |
| **Separación de paneles** | Asumía 17 marcadores LUNAR = panel AVATAR | Distingue explícitamente el **panel clínico armonizado LUNAR (17 marcadores en sangre periférica, Inspiration4 ↔ NHANES)** del **panel del chip de médula ósea AVATAR (ex vivo, Artemis II)**. |

---

## 2. Por qué cambió (Evidencia empírica y aclaración de OSDR LUNAR)

1. **Aclaración oficial del subgrupo OSDR LUNAR (Dra. Hayley Brawley):** los 17 marcadores armonizados de LUNAR **NO son el panel del chip AVATAR**, sino una armonización clínica de química sanguínea y hematología comparable entre datasets públicos (Inspiration4 en OSDR y población terrestre NHANES).
2. **Evidencia empírica de refutación de v1 en datos reales proxy (Inspiration4 `C001`–`C004`, `OSD-569`/`OSD-575`):**
   - Al ejecutar `arn_gemelo.cli` (v1) sobre los 4 astronautas reales de Inspiration4, el modelo monocausal de RNase L colapsó a `post_transcriptional_gain = 0.0` en **4/4 sujetos** (0/17 marcadores desplazados; F1 y F3 fallaron en 4/4) y disparó `MISSING_PATHWAYS_DIAGNOSTIC` señalando exactamente las 4 vías faltantes.
   - Al correr la cadena física `capa1 → capa2 (solo DSB/apoptosis) → capa3` con la dosis LEO reconstruida de Inspiration4 (`1,87 mGy` en 71 h), la apoptosis medular CD34+ fue `0,000000` (`<< A_tol = 0,005`) y desplazó `0/17` marcadores, demostrando que la respuesta aguda observada en LEO (alza de CRP +47,6%, linfopenia -26,8%, caída de WBC -14,6%, alza de glucosa +24,1%, alza de ALP +8,6%, cambios de Hb/Hct/RBC) es gobernada por microgravedad, eje HPA/glucocorticoides, ROS, sensores dsRNA, volumen plasmático y remodelación hepatorrenal-ósea, **no** por saturación de reparación de DSB.
3. **Cobertura alcanzada tras integrar los 6 módulos de Capa 2:** en el contraste contra Inspiration4 (`C001`–`C004`), la simulación desplaza **17/17 marcadores** y coincide en dirección en **17/17** con la media real observada. Esto hace imprescindible formular predicciones **prospectivas y falsables** que sometan a prueba los nuevos mecanismos fuera de Inspiration4.

---

## 3. Separación estricta de parámetros (`ANCLADO_PUBLICADO` vs. `SUPUESTO_EXPLORATORIO`)

En `config_radiobiologia.json`, cada constante de los 6 módulos de Capa 2 queda clasificada de forma auditable en una de dos categorías:
- **`ANCLADO_PUBLICADO`:** constantes tomadas directamente de literatura revisada por pares con DOI verificado vía Crossref/PubMed (p. ej., contracción de volumen plasmático 10–15% y caída de EPO 20–30% de Alfrey 1996 / Leach 1996; incremento de hemólisis ~54% de Trudel 2022; recambio óseo/ALP de Smith 2005; remodelación renal de Siew 2024; cinética ATM/p53 de Bakkenist & Kastan 2003, Batchelor 2008/2011 y Whalen 2008 NSRL; redistribución linfocitaria de Dhabhar 2012 y Crucian 2015/2018; 8-OHdG de Stein & Leskiw 2000). **No pueden modificarse libremente para ajustar datos nuevos.**
- **`SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA`:** ganancias fenomenológicas o escalas horarias sin constante experimental directa publicada (p. ej., déficit residual exacto de $PV$ en R+1, tasas horarias de neocitólisis a 71 h, desplazamientos corpusculares MCV/MCH a 71 h, sensibilidades exactas de ALT/AST/creatinina a 71 h). En v2, cualquier ajuste futuro sobre parámetros exploratorios debe declararse por separado y **nunca** puede violar los rangos de los parámetros `ANCLADO_PUBLICADO`.

---

## 4. Nuevas Predicciones Falsables (Versión 2)

Las reglas de refutación se separan por **régimen de misión** y **tipo de panel**, evitando extrapolar resultados de LEO corto a espacio profundo sin validación independiente.

### 4.1 Régimen A — Misiones LEO cortas y medias (panel clínico LUNAR, sangre periférica *in vivo*, p. ej. misiones comerciales o ISS futuras fuera de Inspiration4)
- **P-LEO-1 (Linfopenia independiente de daño al ADN):** En vuelos LEO sin SPE ($D < 5\text{ mGy}$), el modelo predice caída de `LYMPHOCYTES_ABS` ($\le -15\%$) y `WBC` ($\le -5\%$) junto con elevación de `GLUCOSE` ($\ge +10\%$) con `ATM-P` despreciable ($< 10^{-3}$).
  - *Criterio de refutación:* si en una cohorte LEO independiente ($n \ge 4$) no se observa correlación entre cortisol/estrés HPA y linfopenia, o si la linfopenia ocurre solo en sujetos con biomarcadores de daño al ADN ($\gamma$-H2AX/ATM-P elevados), el módulo de glucocorticoides queda falsado como mecanismo dominante en LEO.
- **P-LEO-2 (Acoplamiento no lineal NF-κB y eje inflamatorio):** Bajo estrés de vuelo LEO, `IL-6` y `CRP` deben elevarse conjuntamente ($\Delta\text{CRP} \ge +15\%$) mientras `IFN-γ` permanece suprimido o sin alza neta por transrepresión Th1/GR.
  - *Criterio de refutación:* si `CRP` sube sin activación previa de `IL-6`/NF-κB, o si `IFN-γ` aumenta simultáneamente $> +25\%$ durante el pico de cortisol en R+1, el acoplamiento no lineal NF-κB/GR queda falsado.
- **P-LEO-3 (Dinámica bifásica de serie roja y remodelación ósea-renal):** En vuelos cortos (3–7 días), el volumen plasmático debe contraerse in-flight ($-8\%$ a $-16\%$) y re-expandirse parcialmente en R+1 manteniendo `RBC` ligeramente positivo o neutro y `Hct` ligeramente negativo mientras `ALP` aumenta ($\ge +4\%$). En vuelos largos ($> 30\text{ días}$), la hemólisis sostenida ($1.54\times$) debe dominar y hacer caer también `RBC` y `HEMOGLOBIN` ($\le -5\%$).
  - *Criterio de refutación:* si en vuelos cortos `Hct` sube más que `RBC` en R+1 de forma sistemática, o si en vuelos largos `RBC` no desciende pese a EPO suprimida y hemólisis elevada, el módulo `eritropoyesis` queda falsado.
- **P-LEO-4 (Validación fuera de muestra F3-v2 en cohorte externa):** Evaluado con parámetros congelados (sin re-ajustar en la cohorte nueva), el modelo multi-vía debe lograr coincidencia de dirección en $\ge 12/17$ marcadores y reducir el $\text{nRMSE}$ global respecto al control nulo ($\Delta = 0$) en al menos un $15\%$ sobre los 5 marcadores reservados de validación (`CRP`, `GLOBULIN`, `NEUTROPHILS_ABS`, `MONOCYTES_ABS`, `ALT`). Si no mejora respecto al control nulo, la parametrización exploratoria queda rechazada por sobreajuste a Inspiration4.

### 4.2 Régimen B — Espacio profundo / Artemis II (chip de médula ósea AVATAR *ex vivo*, ~10 días, GCR + posible SPE)
> **Advertencia de dominio:** Un chip de médula ósea *ex vivo* carece de eje HPA sistémico completo, hígado y riñón. Por ello, los módulos sistémicos (glucocorticoides sistémicos, volumen plasmático, hepatorrenal) **NO aplican directamente** al chip AVATAR salvo que se modelen concentraciones conocidas en el medio de perfusión.

- **P-DS-1 (Separación de regímenes GCR nominal vs. SPE):** En espacio profundo nominal sin SPE (~4–15 mGy en 10 días), el modelo predice que `A_apoptosis` en células CD34+ permanece por debajo de `A_tol = 0,005` y que la señal temprana del chip AVATAR proviene de **ROS mitocondrial + sensores dsRNA (PKR/RIG-I/RNase L) → NF-κB → IL-6/IP-10**, no de saturación masiva de NHEJ/HR.
  - *Criterio de refutación:* si bajo dosis nominal sin SPE ($< 20\text{ mGy}$) el chip AVATAR presenta apoptosis CD34+ masiva ($> 5\%$) sin elevación previa de ROS/8-OHdG ni señalización dsRNA, la cinética de Capa 2 (DSB + ROS) queda falsada.
- **P-DS-2 (Firma de alto LET / HZE en ATM/ATR–p53):** Frente a una dosis equivalente de radiación de bajo LET en tierra, la fracción HZE de espacio profundo debe prolongar la fosforilación de `p53` a 24 h ($> 2\times$ respecto a rayos X a igual dosis) debido a roturas complejas `phi_c`.
  - *Criterio de refutación:* si la cinética de `p53`/ATM-P en el chip AVATAR (o controles de irradiación HZE/NSRL) no muestra retardo de resolución frente a rayos X, el desdoblamiento `phi_s`/`phi_c` y el módulo ATM/ATR–p53 quedan falsados.
- **P-DS-3 (Preservación de F1–F3 de v1 para la rama RNase L):** La contribución estrictamente postranscripcional de RNase L sigue sujeta a los criterios F1 ($|d_m| \ge 0.20$ o $|\Delta_m/y_{\text{pre}}| \ge 5\%$), F2 (cero violaciones de rangos fisiológicos publicados) y F3 ($\text{nRMSE}_{\text{val, modelo}} < \text{nRMSE}_{\text{val, control}}$) cuando se evalúe de forma aislada sobre datos reales del chip AVATAR.

---

## 5. Regla de gobernanza y activación
1. Este archivo es un **borrador** (`docs/criterio_falsacion_v2.md`) cuyo SHA-256 se archiva en `docs/criterio_falsacion_v2.sha256`.
2. **NO sustituye** a `criterio_falsacion_previo.md` ni altera su SHA-256 vigente (`0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`).
3. Solo pasará a estado vigente tras revisión y autorización explícita del investigador principal, previo a la llegada de datos de una cohorte externa o del chip AVATAR de Artemis II.
