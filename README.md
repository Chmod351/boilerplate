# Incidente #01 — La IA se desbocó en `infra/` (y aun así dejó algo legible)

## Resumen del incidente

Un MVP entero generado por IA dejó el código legible y con buena separación de archivos en líneas generales, pero sin una frontera de arquitectura explícita y sin un ejemplo canónico en el boilerplate, el modelo empezó a meter lógica de negocio/aplicación dentro de `infra/` y a acoplar responsabilidades donde no correspondían.

No hubo colapso total ni código ilegible, pero sí el clásico desvío silencioso: cuando la IA no tiene una regla dura y un ejemplo de referencia claro, improvisa dónde poner cada cosa y mezcla capas.

## Qué pasó exactamente

- El modelo separó archivos de forma razonable (lo cual rescata la estructura y permite reubicar piezas sin reescribir todo desde cero).
- En `infra/` terminaron conviviendo detalles de persistencia/transacciones/eventos con orquestación de casos de uso y reglas de flujo.
- Al faltar un ejemplo concreto de dónde vive cada capa y cómo se responden/parsean errores y salidas, el código quedó funcional y legible para un MVP, pero con fronteras difusas que hay que ordenar.

## Lecciones para el boilerplate

- **Una sola fuente de verdad + ejemplo real:** no alcanza con nombrar carpetas (`domain`, `http`, `infra`, `use-cases`); hay que dejar un ejemplo mínimo real y reglas claras de qué puede importar qué.
- **Helpers de respuesta y error desde el día uno:** estandarizar el parseo/armado de respuestas y errores evita que la IA reimplemente formatos, códigos y tipos de error a mano en cada endpoint.
- **Legibilidad no es arquitectura:** que un MVP escrito por IA sea legible y corra bien no significa que las fronteras estén limpias; hay que auditar y ajustar antes de escalar o copiar el patrón al siguiente proyecto.
- **Iterar sin drama:** mover archivos entre capas para ordenar el boilerplate es parte normal del proceso cuando se aprende cómo se comporta el modelo sin guardrails estrictos.

tengo que incoporar de entrada en la planificacion de las validaciones, cantidad de caracteres minimos y maximos puede haber

```
export const boundedString = (min: number, max: number) =>
  z.string().trim().min(min).max(max);

export const optionalBoundedString = (min: number, max: number) =>
  z.string().trim().min(min).max(max).optional();
```

tengo que armarle ya un errror handlers
