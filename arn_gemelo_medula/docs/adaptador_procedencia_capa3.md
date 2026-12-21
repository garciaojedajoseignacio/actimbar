# Adaptador de Procedencia Capa 3 → `arn_gemelo.cli` (`capa3/adaptador_procedencia.py`)

## 1. Advertencia epistémica obligatoria
El archivo `src/arn_gemelo/cli.py` está congelado por protocolo y **NO debe modificarse** (SHA-256 verificado: `f3f80e413cf7630d517da6c89cde0b37e467a120de7f2c0ba538653c7501bb3b`). En su implementación original, cualquier ejecución de `python3 -m arn_gemelo.cli --input-json <archivo>` fija de manera inmutable `data_provenance = "REAL_ARTEMIS_II"`.

**NUNCA** se debe invocar directamente `arn_gemelo.cli --input-json` sobre una salida simulada de Capa 3 sin envolverla con este adaptador, ya que etiquetaría una simulación como si fueran datos reales de Artemis II / chip AVATAR.

## 2. Qué hace `capa3/adaptador_procedencia.py`
1. Recibe un JSON de salida de Capa 3 (por ejemplo `resultados/inspiration4_cadena_3capas/capa3_inspiration4_6modulos.json`) y extrae los campos requeridos por el CLI (`subject_id`, `markers`, `pre_mission`, `post_mission`, `validation_markers`, `pre_mission_sd`).
2. Valida estrictamente el flag de procedencia (`--provenance`, por defecto `SIMULACION_CAPA3`): **rechaza con `ValueError`** cualquier intento de usar `REAL_ARTEMIS_II`, `CHIP_AVATAR`, `REAL_AVATAR` o variantes.
3. Invoca el CLI real `python3 -m arn_gemelo.cli --input-json ...` **sin modificar `src/arn_gemelo/cli.py`**.
4. Sobrescribe `data_provenance` en la salida JSON con `"SIMULACION_CAPA3"`, conserva `"cli_raw_data_provenance_overridden": "REAL_ARTEMIS_II"` para trazabilidad completa y adjunta un bloque `provenance_adapter` con los SHA-256 verificados en tiempo de ejecución de `src/arn_gemelo/cli.py` y `criterio_falsacion_previo.md`.

## 3. Uso por línea de comandos
```bash
PYTHONPATH=src:. python3 -m capa3.adaptador_procedencia \
  --capa3-json resultados/inspiration4_cadena_3capas/capa3_inspiration4_6modulos.json \
  --output-json resultados/inspiration4_cadena_3capas/adaptador_procedencia_inspiration4.json \
  --provenance SIMULACION_CAPA3
```

## 4. Resultado de la corrida sobre Inspiration4 (6 módulos de Capa 2)
Al evaluar la salida simulada de Capa 3 de Inspiration4 a través de `arn_gemelo.cli`, el adaptador devolvió `data_provenance = "SIMULACION_CAPA3"` (sobrescribiendo `"REAL_ARTEMIS_II"`), con `cli_modified = false` y hashes verificados en tiempo de ejecución.
