# Acceso offline 2.2.0 · búsqueda por nombre completo

Preparado el 28 de noviembre de 2026 para una sola laptop Windows x64.

## Funcionalidad terminada localmente

- Búsqueda sin internet por nombres y ambos apellidos, con acentos o sin ellos,
  mayúsculas, espacios adicionales y apellidos en distinto orden.
- Resultados del evento seleccionado con nombre completo, folio, asesor, grupo y
  situación. Los homónimos requieren selección explícita; no se elige al primero.
- Revisión de la fotografía en la ficha y check obligatorio de identidad antes
  de habilitar el botón de ingreso sin QR. La búsqueda no registra entradas.
- Se mantienen confirmación, pago/cortesía, QR emitido/activo, vigencia y entrada
  previa. El ingreso por nombre bloquea después el QR y viceversa.
- Historial y cola distinguen QR de Nombre y fotografía. La cola conserva
  pendientes y sus IDs después de reiniciar, de perder una respuesta o de fallar
  el nuevo servicio. No inventa, recupera ni descarga QR en claro para buscar.
- Las bases v2 existentes agregan origen con valor heredado qr. Se conservan
  descargas, fotografías, entradas anteriores y pendientes de 2.1.
- Versión Assembly/FileVersion 2.2.0.0 con runtime incluido. No se borró la
  versión anterior, el avance original, archivos .bak ni archivos del usuario.

Los nombres permanecen cifrados en SQLite; la búsqueda descifra solamente en
memoria. Cada evento utiliza su base y su descarga vigente.

## Pruebas ejecutadas

| Comprobación | Resultado | Entorno |
|---|---:|---|
| Aplicación Windows | 105 aprobadas | SQLite, DPAPI, JPEG/WebP y controles WinForms reales; Auth/HTTP simulados |
| Nueva RPC por nombre | 37 aprobadas | PostgreSQL PGlite local, datos ficticios; permisos, aislamiento, reintentos y rollback |
| Nuevo endpoint por nombre | 16 aprobadas | Handlers con Auth/RPC simulados |
| HTTP del flujo manual | 14 aprobadas | Transporte y guard reales en localhost; Auth/RPC simulados |
| Regresión SQL QR | 37 aprobadas | PostgreSQL local |
| Regresión endpoint QR | 15 aprobadas | Handlers simulados |
| Tipado y lint | Aprobados | Deno check con lock propio congelado y ESLint del repositorio |
| Release Windows x64 | Aprobado | SDK 10.0.404, runtime 10.0.15, versión 2.2.0.0 |

Se probaron apellidos en orden inverso, acentos Unicode, homónimos, elección por
folio, evento cruzado, selección antigua al renovar descarga, foto ausente,
pago/estado no autorizables, carrera QR/nombre, pérdida de respuesta y migración
de una base 2.1 con una entrada QR pendiente. La interfaz real exigió el check,
mostró la foto ficticia y registró exactamente una entrada al pulsar el botón.

La lectura de códigos de un lector USB físico sigue pendiente en el equipo de
recepción. La búsqueda no necesita el lector. La verificación real anterior
2.1 cubrió Auth, Storage, descarga de ambos eventos, entrada ficticia con la red
Windows desconectada y sincronización QR; su ensayo fue limpiado. El nuevo
flujo por nombre también se comprobó contra los servicios publicados, como se
detalla más adelante. El ensayo actual bloqueó todas las solicitudes HTTP de la
interfaz de revisión e ingreso; no se desconectó físicamente toda la VM.

## Activación autorizada y realizada

El 28 de noviembre de 2026, con autorización explícita del usuario, se aplicó
únicamente la migración de la nueva RPC y se publicó la nueva Edge:

- RPC offline_sincronizar_manual, mediante la migración
  20261128144415_acceso_offline_manual.sql.
- Edge acceso-offline-manual, con verify_jwt=true y lock propio.

No reemplaza las funciones QR, de pagos, de invitaciones ni de acceso online.
El servidor revalida JWT, perfil/rol/asignación activos, paquete del usuario,
equipo y evento, pareja registro/invitación incluida en la descarga, foto
existente, estado y pago/cortesía actuales y ausencia de ingreso previo.
Las operaciones se auditan con origen=nombre y conservan la idempotencia.

Verificación posterior: las definiciones de las 60 funciones SQL anteriores y
las versiones/hashes de las 34 Edge anteriores permanecen idénticas. La Edge
manual v1 está ACTIVE con verify_jwt=true. La RPC deniega ejecución a anon;
una solicitud HTTP pública real sin sesión devolvió 401.

## Ensayo integral real completado y limpio

El 28 de noviembre de 2026, tras reiniciar Windows, se validó la sesión real de
la cuenta administradora y se creó únicamente el folio sintético
EA26-BA71873135E24917B13DF35066CEFC75, de Chiapas, con un dibujo de prueba.

- Descarga real: 93 fichas y 93 fotos, guardadas únicamente en una carpeta de
  ensayo aislada y cifrada. La carpeta operativa del usuario no se modificó.
- Apellidos en orden inverso localizaron únicamente el folio correcto.
- Sin invitación emitida: aplicación y servidor rechazaron la entrada.
- Con invitación emitida y vigente: se habilitó la revisión por nombre.
- Invitación revocada después de descargar: el servidor rechazó el ingreso.
- Interfaz WinForms real: mostró la foto sintética y exigió el check de identidad.
  Registró una sola entrada con un transporte que bloqueaba toda solicitud HTTP;
  contador de solicitudes durante revisión/ingreso: cero.
- Al reabrir la base local, la entrada seguía pendiente con origen nombre.
- Sincronización HTTP real: una entrada recibida, cero pendientes y cero conflictos.
- Reintento de la misma operación: devolvió la confirmación anterior.
- Lectura posterior del mismo QR: ya_ingreso, sin una segunda entrada.
- Paquete de Chiapas dirigido a RADEV’S y a otro dispositivo: ambos rechazados.
- Auditoría SQL: exactamente un acceso, operador obtenido de la sesión y origen
  nombre. Cero envíos de WhatsApp; no se creó secreto QR en Vault.
- Limpieza transaccional limitada a ese ensayo y sus dos paquetes de descarga.
  Confirmación posterior: cero registros, personas, invitaciones, accesos,
  paquetes y operaciones del ensayo.
- Foto sintética 08e1bb7b-e741-4afe-b60e-577476ad3138.png eliminada con confirmación
  específica del usuario; Storage confirmó cero objetos para esa ruta exacta.
- Se retiró la copia local cifrada del ensayo y sus archivos temporales de QR y
  cola. Se conservaron la carpeta operativa, sus sesiones y sus pendientes.

La comparación final confirmó intactas las 60 funciones SQL y las 34 Edge
anteriores. Solo se agregó la RPC manual y acceso-offline-manual v1.

Los asesores de seguridad señalan la nueva RPC SECURITY DEFINER ejecutable por
authenticated: es el contrato intencional. La función valida auth.uid, perfil,
rol y asignación activos y vincula paquete, usuario, equipo, evento e invitación.
Anon carece de EXECUTE. Las tablas offline siguen privadas, con RLS y sin acceso
directo. Las demás advertencias del proyecto corresponden a objetos anteriores;
no se modificaron sus permisos ni configuración durante esta entrega.

Plan de reversión: primero sincronizar/resguardar todos los pendientes por
nombre; retirar únicamente la Edge manual y aplicar su rollback. Las entradas
ya recibidas se conservan. No utilizar 2.1 para pendientes creados por nombre.
