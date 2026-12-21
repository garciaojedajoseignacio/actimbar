# Especificación Conceptual — Módulo de Genotipo (NO INTEGRADO / NO CALIBRABLE)

- **Estado:** `NO_IMPLEMENTADO` / `NO_CALIBRABLE` / `SIN_EFECTO_EN_F1_F3`
- **Relación con `criterio_falsacion_previo.md`:** Fuera del alcance de la hipótesis $H_1$ sellada (SHA-256 `0bd90e85ae8ba0845394f64a4956909cd707ae6c1930675024be8a6d39d16aed`). No altera `src/arn_gemelo/cli.py`, `twin_model.py`, `calibration.py` ni `control_falsification.py`.

## 1. Propósito conceptual
Documentar cómo se acoplaría en una fase futura un vector de multiplicadores genotípicos $g_k$ sobre parámetros de respuesta al daño por radiación y estrés oxidativo, **exclusivamente** cuando existan genotipos reales de la tripulación o proxies poblacionales públicos validados y se haya completado la evaluación de $H_1$ sobre los datos reales de *Artemis II*.

## 2. Genes candidatos del trabajo previo del investigador
Según el panel catalogado en `/workspace/radiogenomica_chile/config/panel_genes.csv` (100 genes) y `config/snps_radiotoxicidad.csv` (50 SNPs):
- **Reparación DSB (HR):** *ATM*, *BRCA1*, *BRCA2*, *XRCC2*, *XRCC3*
- **Reparación DSB (NHEJ):** *XRCC4*, *XRCC5*, *XRCC6*
- **Vía Fanconi:** *FANCA*, *FANCD2* (junto con el complejo nuclear FA)
- **NER:** *ERCC1*, *ERCC2*, *ERCC3*, *ERCC4*, *ERCC5*, *ERCC6*, *ERCC8*
- **BER:** *XRCC1*
- **Defensa antioxidante mitocondrial:** *SOD2*

## 3. Reglas estrictas de integridad y no calibrabilidad
1. **Valor por defecto congelado:** Mientras no existan genotipos reales ni proxies validados, todo multiplicador permanece fijado en `1.0` (sin grados de libertad añadidos).
2. **Rango de sensibilidad ilustrativo (`0,5–2,0`):** Declarado explícitamente como **`SUPUESTO_EXPLORATORIO_SIN_FUENTE_PUBLICADA`**. No debe presentarse como rango fisiológico publicado ni usarse como cota de calibración en `calibration.py`.
3. **Prohibición de calibración por sujeto sobre el panel actual:** El panel OSDR LUNAR tiene 17 marcadores (≤12 de calibración, ≥5 reservados para F3) y el módulo RNase L ya calibra 5 parámetros libres. Calibrar multiplicadores por gen (6 familias → 11 parámetros; 7–13+ genes individuales → 12–18+ parámetros) saturaría o subdeterminaría el ajuste y generaría colinealidad estructural con `post_transcriptional_gain`.
4. **Respeto a F2:** Si en el futuro se implementara este módulo con genotipos medidos, cualquier parámetro resultante con rango fisiológico publicado debe evaluarse **antes y después** del multiplicador mediante `check_sanity()`, sin silenciar violaciones.
