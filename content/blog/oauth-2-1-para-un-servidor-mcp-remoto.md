---
title: "Autorización OAuth 2.1 para un servidor MCP remoto: guía con vocabulario de la spec"
description: "Qué ocurre cuando Claude, Cursor o VS Code se conectan a tu MCP remoto: 401, descubrimiento, registro del cliente, PKCE, consentimiento y refresh; y tres arquitecturas para implementarlo."
date: "2026-12-21T12:00"
tags: [mcp, oauth, nuxt, seguridad, autenticación]
---

Si ya has puesto un «Entrar con Google» en una app, conoces la mitad de OAuth sin saberlo. Lo que cambia con un **servidor MCP remoto** es que quien se conecta no es tu frontend, sino un programa que no has escrito (Claude, Cursor, VS Code…) y del que no sabes nada de antemano. Esta guía explica qué ocurre en esa conexión, con el vocabulario exacto de la spec, y te ayuda a elegir cómo implementarlo.

> Referencia: la revisión más reciente de la spec de autorización de MCP es la **2026-07-28** ([Authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)). Todo lo normativo de este artículo está contrastado contra ella y contra los RFC enlazados. Donde cambia respecto a revisiones anteriores, lo señalo.

## Resumen en 5 puntos

1. **La autorización en MCP es opcional, pero si la usas sobre HTTP, la spec dice que sigas OAuth 2.1** (que sigue siendo un borrador del IETF: la spec cita `draft-ietf-oauth-v2-1-13`).
2. **Tu MCP es un *resource server*.** Solo verifica tokens. Quien los emite es un *authorization server*, que puede ser otro servicio o tu propia app.
3. **Todo empieza con un `401` con `WWW-Authenticate`**. De ahí el cliente descubre, solo, dónde está el authorization server, se registra, lanza el navegador y obtiene un token. Tú no configuras nada en el cliente salvo la URL.
4. **Hay tres arquitecturas razonables**: authorization server externo (Better Auth, Clerk, Okta, WorkOS), tu MCP como authorization server reutilizando la sesión (`accounts()` en Nuxt MCP Toolkit) o implementación propia. La elección depende de si ya tienes un proveedor, de cuánto necesitas revocar y de cuánto código quieres mantener.
5. **Los errores caros son siempre los mismos**: `redirect_uri` mal validada, códigos reutilizables, no comprobar la *audience* del token y `issuer` roto detrás de un proxy.

## 1. El problema: por qué pegar una API key a mano no escala

La primera versión de casi cualquier MCP remoto es una API key en una cabecera:

```json
{
  "mcpServers": {
    "mi-api": {
      "url": "https://example.com/mcp",
      "headers": { "Authorization": "Bearer sk_live_..." }
    }
  }
}
```

Funciona para ti. Deja de funcionar cuando:

- **Los usuarios no son tú.** Cada persona tendría que entrar en tu panel, generar una clave, copiarla y pegarla en un JSON. Muchos clientes (por ejemplo, los conectores web) ni siquiera tienen dónde pegarla.
- **La clave no dice quién es el usuario ni qué le has dejado hacer.** Suele ser un secreto de larga vida con todos los permisos.
- **No hay consentimiento.** Nadie ve «Claude quiere leer tus proyectos» y pulsa Aprobar.
- **Rotar o revocar es manual**, y la clave termina en un repositorio, un chat o un log.

OAuth resuelve esto con un baile estándar: el cliente abre el navegador, el usuario inicia sesión en *tu* sitio, aprueba lo que el cliente pide y el cliente recibe un token acotado y caducable. La parte valiosa de la spec de MCP es que fija el baile para que **cualquier cliente funcione con cualquier servidor sin configuración previa**.

## 2. Glosario

Uso estos términos, siempre con el mismo significado, en el resto del texto.

| Término | En una frase |
| --- | --- |
| **Resource owner** | La persona dueña de los datos y la que decide si un cliente puede acceder a ellos. |
| **Resource server** | El servidor que guarda los recursos protegidos y acepta *access tokens*: aquí, tu servidor MCP. |
| **Authorization server** | El servidor que autentica al usuario, pide consentimiento y emite tokens; puede ser el mismo proceso que el resource server o uno aparte. |
| **Client** | La aplicación que actúa en nombre del usuario: Claude, Cursor, VS Code… |
| **Client público / confidencial** | Público: no puede guardar un secreto (una app de escritorio, un CLI), así que se protege con PKCE. Confidencial: corre en un servidor y puede autenticarse con secreto o clave privada. |
| **Access token** | Credencial de corta vida que el cliente envía en `Authorization: Bearer` a cada petición. |
| **Refresh token** | Credencial de larga vida que solo sirve para pedir un nuevo access token al authorization server. |
| **Scope** | Un permiso nombrado (`files:read`) que acota qué puede hacer el token. |
| **Audience / resource indicator** | La audience es el destinatario del token; el *resource indicator* ([RFC 8707](https://www.rfc-editor.org/rfc/rfc8707.html)) es el parámetro `resource` con el que el cliente dice para qué servidor lo pide. |
| **PKCE (S256)** | ([RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)) El cliente genera un secreto de un solo uso (`code_verifier`), envía su hash SHA-256 (`code_challenge`) al empezar y revela el original al canjear el código; así un código robado no sirve. |
| **Authorization code** | Código de un solo uso y vida muy corta que el navegador devuelve al cliente y que este canjea por tokens. |
| **Consent** | La pantalla donde el resource owner aprueba o rechaza lo que el cliente pide. |
| **Redirect URI** | La URL a la que el authorization server devuelve el navegador (con el código) y que debe estar registrada de antemano. |
| **Dynamic Client Registration (DCR)** | ([RFC 7591](https://datatracker.ietf.org/doc/html/rfc7591)) El cliente hace `POST` a un endpoint de registro y recibe un `client_id`. **Deprecada en la spec de MCP desde 2026-07-28.** |
| **Client ID Metadata Documents (CIMD)** | ([borrador del IETF](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)) El `client_id` es una URL HTTPS que apunta a un JSON con los datos del cliente; el authorization server lo descarga. |
| **Protected Resource Metadata (PRM)** | ([RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728)) JSON que publica el resource server para decir, entre otras cosas, qué authorization servers acepta. |
| **Authorization Server Metadata (ASM)** | ([RFC 8414](https://datatracker.ietf.org/doc/html/rfc8414)) JSON que publica el authorization server con sus endpoints y capacidades. |
| **`WWW-Authenticate` / `resource_metadata`** | Cabecera del `401` ([RFC 6750](https://datatracker.ietf.org/doc/html/rfc6750#section-3)); el parámetro `resource_metadata` ([RFC 9728 §5.1](https://datatracker.ietf.org/doc/html/rfc9728#name-www-authenticate-response)) contiene la URL de la PRM. |

Una analogía para tu «Entrar con Google»: ahí tu app era el *client*, Google el *authorization server* y tú el *resource owner*. La diferencia ahora es que tu app es el *resource server*, el cliente es de un tercero y **puede que ni siquiera exista un Google de por medio**.

## 3. El flujo completo, paso a paso

```mermaid
sequenceDiagram
    autonumber
    participant C as Cliente MCP
    participant U as Usuario / Navegador
    participant R as Resource Server (MCP)
    participant A as Authorization Server

    C->>R: Petición MCP sin token
    R-->>C: 401 + WWW-Authenticate con resource_metadata
    C->>R: GET Protected Resource Metadata
    R-->>C: JSON con authorization_servers
    C->>A: GET Authorization Server Metadata
    A-->>C: JSON con endpoints y capacidades
    Note over C,A: Registro: CIMD, cliente preregistrado o DCR
    C->>C: Genera code_verifier y code_challenge S256
    C->>U: Abre el navegador con la URL de autorización
    U->>A: GET authorize con code_challenge, resource, scope y redirect_uri
    A->>U: Login si no hay sesión
    A->>U: Pantalla de consentimiento
    U->>A: Aprueba
    A-->>U: Redirección a redirect_uri con code e iss
    U->>C: Entrega el code al cliente
    C->>A: POST token con code, code_verifier y resource
    A-->>C: Access token y refresh token
    C->>R: Petición MCP con Authorization Bearer
    R-->>C: Respuesta MCP
    Note over C,A: Cuando el access token caduca
    C->>A: POST token con grant_type refresh_token
    A-->>C: Nuevo access token y nuevo refresh token
```

### 3.1. `401` con `WWW-Authenticate`

El cliente intenta usar el MCP sin token. El resource server responde `401` e indica dónde está su metadata:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource",
                         scope="files:read"
```

La spec obliga al servidor a implementar al menos uno de dos mecanismos: incluir `resource_metadata` en la cabecera o servir la PRM en una URL *well-known*. Los clientes deben soportar ambos: usan la cabecera si está y, si no, prueban `/.well-known/oauth-protected-resource/<ruta-del-mcp>` y luego `/.well-known/oauth-protected-resource` en la raíz. El parámetro `scope` es opcional (la spec dice **SHOULD**) y sirve para que el cliente pida solo lo necesario.

### 3.2. Descubrimiento

**Paso 1: PRM** (RFC 9728). El cliente descarga la metadata del resource server:

```json
{
  "resource": "https://mcp.example.com/mcp",
  "authorization_servers": ["https://auth.example.com"],
  "scopes_supported": ["files:read", "files:write"],
  "bearer_methods_supported": ["header"]
}
```

La spec exige que incluya `authorization_servers` con al menos uno. Si hay varios, el cliente elige, y debe guardar un registro y tokens **por separado para cada uno**. `resource` es el identificador canónico de tu MCP, y será la *audience* de los tokens.

**Paso 2: ASM** (RFC 8414). Con el `issuer` en la mano, el cliente construye la URL de metadata. Está obligado a probar varias, en orden. Para un issuer sin ruta (`https://auth.example.com`):

1. `/.well-known/oauth-authorization-server`
2. `/.well-known/openid-configuration`

Para un issuer con ruta (`https://auth.example.com/tenant1`) añade variantes con la ruta insertada y con la ruta añadida al final (la spec las lista en orden). Después **valida que el campo `issuer` del documento sea idéntico al usado para construir la URL**; si no, lo descarta. Es una defensa contra metadata suplantada, y también la causa nº 1 de fallos detrás de un proxy (sección 5).

Del ASM interesan, entre otros: `authorization_endpoint`, `token_endpoint`, `registration_endpoint` (si hay DCR), `client_id_metadata_document_supported`, `code_challenge_methods_supported` y `scopes_supported`. Importante: **si falta `code_challenge_methods_supported`, el cliente MCP debe negarse a continuar**, porque es su único modo de saber que hay PKCE.

### 3.3. Registro del cliente

Un authorization server normal conoce de antemano a sus clientes. Aquí no, y la spec define tres vías, con esta prioridad sugerida a los clientes:

1. **Preregistro**, si el cliente ya tiene un `client_id` para ese servidor.
2. **CIMD**, si el ASM trae `client_id_metadata_document_supported: true`. El `client_id` es una URL `https` con ruta (por ejemplo `https://app.example.com/client.json`) y el documento debe incluir al menos `client_id`, `client_name` y `redirect_uris`, con un `client_id` que coincida exactamente con la URL.
3. **DCR** (RFC 7591), si el ASM trae `registration_endpoint`. Sigue siendo válida por compatibilidad, pero **está deprecada** desde la revisión 2026-07-28 y los nuevos desarrollos deberían preferir CIMD.

Un documento CIMD, tal como lo muestra la spec:

```json
{
  "client_id": "https://app.example.com/oauth/client-metadata.json",
  "client_name": "Example MCP Client",
  "redirect_uris": ["http://127.0.0.1:3000/callback", "http://localhost:3000/callback"],
  "grant_types": ["authorization_code"],
  "response_types": ["code"],
  "token_endpoint_auth_method": "none"
}
```

Ojo con dos matices. Primero, DCR pasó de «MAY» en la revisión 2025-11-25 a *deprecada* en la 2026-07-28, y en la práctica todavía hay muchos clientes que solo hablan DCR, así que un authorization server que quiera ser compatible con todos hoy soporta ambas. Segundo, CIMD no resuelve por sí solo la suplantación de un cliente local: cualquiera puede escribir un `redirect_uris` con `localhost`. Por eso la spec pide que la pantalla de consentimiento muestre el *host* de la redirect URI.

### 3.4. Authorization code con PKCE

El cliente genera un `code_verifier` aleatorio, calcula `code_challenge = BASE64URL(SHA256(code_verifier))` y abre el navegador en el `authorization_endpoint` con, entre otros:

```text
response_type=code
client_id=...
redirect_uri=http://127.0.0.1:3000/callback
code_challenge=...&code_challenge_method=S256
scope=files:read
resource=https%3A%2F%2Fmcp.example.com%2Fmcp
state=...
```

Tres obligaciones de la spec que conviene recordar:

- **PKCE con `S256`** siempre que el cliente pueda.
- **`resource` (RFC 8707) en la petición de autorización *y* en la de token**, con el URI canónico del MCP, *aunque* el authorization server no lo soporte.
- Que el cliente use `state` y descarte respuestas que no coincidan (spec: **SHOULD**).

### 3.5. Consentimiento

Si el usuario no tiene sesión en el authorization server, primero hace login (con tu formulario, con Google, con lo que sea: **eso es asunto interno del authorization server**, el cliente MCP no lo ve). Después llega el *consent*: la spec exige mostrar con claridad el host de la redirect URI; conviene mostrar también el nombre del cliente y los scopes pedidos. Al aprobar, el navegador vuelve a la `redirect_uri` con un `code` (y, en la revisión 2026-07-28, un parámetro `iss`).

La revisión 2026-07-28 añade una defensa contra *mix-up attacks* (RFC 9207): el cliente anota el `issuer` antes de abrir el navegador y, si la respuesta trae `iss`, debe compararlo con el anotado antes de enviar el código a ningún token endpoint. Los authorization servers **deberían** incluirlo, y la spec avisa de que en una revisión futura pasará a ser obligatorio.

### 3.6. Canje del código

El cliente hace `POST` al `token_endpoint`:

```text
grant_type=authorization_code
code=...
redirect_uri=...
client_id=...
code_verifier=...
resource=https%3A%2F%2Fmcp.example.com%2Fmcp
```

El authorization server comprueba que `SHA256(code_verifier)` coincide con el `code_challenge` guardado, que el código no se ha usado ni ha caducado, que `redirect_uri` y `client_id` son los mismos del inicio, y responde con `access_token`, `expires_in` y, si procede, `refresh_token`.

### 3.7. Llamadas con Bearer

```http
POST /mcp HTTP/1.1
Host: mcp.example.com
Authorization: Bearer eyJhbGciOi...
```

Reglas de la spec: la cabecera va en **todas** las peticiones, el token **nunca** en la query string, y el servidor debe validar que el token se emitió *para él* (audience) y responder `401` si no es válido o está caducado. Un `403` con `error="insufficient_scope"` y el `scope` necesario permite al cliente pedir más permisos (*step-up*).

### 3.8. Refresh

Cuando el access token caduca, el cliente hace `POST` al token endpoint con `grant_type=refresh_token`. Para clientes públicos, la spec exige que el authorization server **rote** el refresh token (cada uso entrega uno nuevo e invalida el anterior). El cliente no debe dar por hecho que le darán refresh token: es decisión del authorization server, y por eso la spec dice que el MCP **no** debe poner `offline_access` en su `scope` ni en `scopes_supported`: un refresh token no es un requisito del recurso.

### 3.9. Ciclo de vida del código y del token

Los dos son credenciales que solo avanzan hacia el final: ninguno «resucita». Tenerlo claro evita bugs como aceptar un código dos veces.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Emitido: el usuario aprueba el consentimiento
    Emitido --> Usado: canje correcto con code_verifier
    Emitido --> Expirado: pasa su vida corta, de segundos
    Usado --> [*]
    Expirado --> [*]
    note right of Usado
        Un segundo intento con el mismo código
        debe fallar, y conviene revocar
        los tokens que ya emitió
    end note
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Activo: canje del código o refresh
    Activo --> Expirado: llega exp
    note right of Expirado
        El cliente pide otro token con el refresh token
        y nace un token nuevo en estado Activo
    end note
    Activo --> Revocado: el usuario desconecta el cliente o se cambia el secreto
    Expirado --> [*]
    Revocado --> [*]
```

El access token expirado solo vuelve a «activo» emitiendo **otro** token con el refresh token; el expirado en sí no se reactiva. Y cuánto de fácil es llegar a «revocado» es justo lo que distingue las tres arquitecturas de la sección siguiente.

## 4. Tres arquitecturas

El resource server (tu MCP) es siempre el mismo. Lo que varía es **quién es el authorization server** y **cómo se verifica el token**.

```mermaid
flowchart LR
    subgraph A["a) Authorization server externo"]
        direction LR
        CA["Cliente MCP"] -->|"1. obtiene token"| ASA["Better Auth, Clerk, Okta o WorkOS<br/>EMITE el JWT"]
        CA -->|"2. Bearer JWT"| RSA["MCP<br/>VERIFICA firma con JWKS,<br/>iss, aud y exp"]
        RSA -.->|"descarga claves públicas"| ASA
    end
    subgraph B["b) El MCP es su authorization server"]
        direction LR
        CB["Cliente MCP"] -->|"1. authorize y token"| MB["MCP: ruta /mcp/oauth<br/>EMITE token cifrado"]
        CB -->|"2. Bearer"| MB2["MCP: ruta /mcp<br/>VERIFICA con su secreto"]
        SB["Sesión de tu app"] -.->|"identifica al usuario"| MB
    end
    subgraph C["c) Implementación propia"]
        direction LR
        CC["Cliente MCP"] -->|"1. authorize y token"| MC["Tu código<br/>EMITE token opaco<br/>y guarda su hash"]
        CC -->|"2. Bearer"| MC2["MCP<br/>VERIFICA buscando el hash<br/>en la base de datos"]
        DB[("Tablas: clientes,<br/>códigos y tokens")] <-.-> MC
        DB <-.-> MC2
    end
```

### a) Authorization server externo; el MCP solo verifica JWT

Delegas en Better Auth, Clerk, Okta, WorkOS o cualquier otro proveedor que emita JWT. Tu MCP publica la PRM apuntando a ese issuer y, para cada petición, comprueba la firma contra la JWKS del proveedor y valida `iss`, `aud` (que debe ser el `resource` de tu MCP) y `exp`.

Con Nuxt MCP Toolkit se reduce a esto (los adaptadores `betterAuth()`, `clerk()`, `okta()` y `workos()` rellenan los valores por convención de cada proveedor):

```ts
// server/mcp/index.ts
import { defineMcpServer } from '@nuxtjs/mcp-toolkit/server'

export default defineMcpServer({
  oauth: { issuer: 'https://auth.example.com' },
})
```

**Ventajas**
- Cero código de OAuth en tu MCP: registro, consentimiento, rotación y seguridad son de otro.
- Verificación local y sin estado: no hay consulta a base de datos por llamada.
- Un solo sitio de usuarios para todas tus apps.

**Desventajas**
- **Revocación lenta**: un JWT verificado localmente sigue valiendo hasta su `exp`. Se mitiga con tokens cortos (por ejemplo 15 minutos) o con una comprobación en cada llamada.
- Dependes de que el proveedor emita JWT con la *audience* correcta y soporte `resource`. No todos lo hacen por defecto: en Clerk, por ejemplo, hay que seguir la configuración específica para clientes MCP.
- Coste y acoplamiento (precios, límites, migraciones).

### b) El propio MCP como authorization server, reutilizando la sesión

Si tu app ya tiene login (por ejemplo con `nuxt-auth-utils` y GitHub), no necesitas otro sistema de usuarios. Nuxt MCP Toolkit tiene `accounts()`, que convierte el endpoint MCP en un authorization server pequeño bajo su propia ruta (`/mcp/oauth/*`, con su ASM en `/.well-known/oauth-authorization-server/mcp`). Lee al usuario de la sesión que ya existe, muestra el consentimiento y emite los tokens.

```ts
// server/mcp/index.ts
import { defineMcpServer } from '@nuxtjs/mcp-toolkit/server'
import { accounts } from '@nuxtjs/mcp-toolkit/oauth/accounts'

export default defineMcpServer({
  oauth: accounts({
    login: '/login',
    user: async (event) => {
      const { user } = await getUserSession(event)
      return user && { sub: String(user.id), name: user.name, email: user.email }
    },
  }),
  authorize: async ({ sub }) => ((await isAdmin(sub)) ? ['read', 'admin'] : ['read']),
})
```

`login` recibe `?redirect=<ruta>` y debe devolver al usuario ahí tras iniciar sesión (y solo a rutas de tu propio sitio). En producción hay que fijar `NUXT_APP_SECRET`: de él sale la clave con la que se cifra todo lo que emite el endpoint.

**Ventajas**
- Menos piezas: usas tu login actual, sea GitHub, Google o un formulario.
- **Sin almacenamiento**: registros de clientes, códigos, tokens y consentimientos se cifran con el secreto, así que cualquier instancia (también serverless) los acepta sin base de datos compartida.
- `authorize` se ejecuta en cada llamada, de modo que quitar acceso a un usuario surte efecto en su siguiente petición.

**Desventajas**
- **Sin estado también implica sin revocación individual**: no se puede revocar un token concreto ni detectar la reutilización de un refresh token robado. La salida es `authorize` (cortar al usuario) o cambiar el secreto (cierra la sesión de *todos* los clientes).
- Los tiempos los fija la librería: access token de 10 minutos, código de 60 segundos y *grant* del refresh token de 30 días desde el último uso.
- **Dependiente de versión**: `accounts()` está documentado en la rama **1.x** de `@nuxtjs/mcp-toolkit` (en el momento de escribir esto, `1.0.0-beta.16`, con Nuxt 4.6 o superior); la rama 0.x estable (`0.24.6`) no lo documenta. Comprueba la versión y la API antes de depender de ello.

### c) Implementación propia

Escribes tú el authorization server dentro de tu backend. Mínimo imprescindible:

- Endpoints: PRM, ASM, `authorize`, `token` y, si quieres compatibilidad, `register` (DCR) y/o la descarga de documentos CIMD.
- Tablas: `oauth_clients` (o caché de CIMD), `authorization_codes` (hash del código, `client_id`, `redirect_uri`, `code_challenge`, `resource`, `scope`, `user_id`, `expires_at`, `used_at`) y `tokens` (hash del access token, hash del refresh, `scope`, `resource`, `user_id`, `expires_at`, `revoked_at`).
- Un token «tipo API key»: una cadena aleatoria opaca de ≥ 32 bytes. Guardas **solo su hash** y la verificación consiste en hashear lo que llega y buscarlo.

**Ventajas**
- **Revocación inmediata** y control total: lista de sesiones, «desconectar este cliente», auditoría.
- Tus reglas: duraciones, scopes por plan, límites por cliente.
- Compatible con tu sistema de API keys actual: el token OAuth es una clave más, con caducidad y vinculada a un cliente.

**Desventajas**
- **Es el que más trabajo da y el que más riesgos tiene.** Cada punto de la sección 5 pasa a ser tuyo.
- Una consulta a base de datos por petición (o una caché con su invalidación).
- Debes mantenerte al día con la spec: CIMD, `iss`, deprecación de DCR…

### Comparación

| | a) Externo (JWT) | b) `accounts()` | c) Propio |
| --- | --- | --- | --- |
| **Estado / almacenamiento** | En el proveedor; el MCP no guarda nada | Ninguno: todo cifrado con un secreto | Tablas propias de clientes, códigos y tokens |
| **Revocación** | Hasta `exp` salvo comprobación adicional | Por usuario (`authorize`) o global (cambiar secreto) | Por token, inmediata |
| **Duración de tokens** | La configuras en el proveedor | Fija: 10 min (access), 30 días (refresh) | La que quieras |
| **Esfuerzo** | Bajo (configuración) | Bajo (una función `user` y una página de login) | Alto |
| **Seguridad** | Delegada; vigila *audience* y `iss` | Delegada en la librería; vigila el secreto y la versión | Totalmente tuya |

## 5. Errores y puntos de seguridad frecuentes

**Validación de `redirect_uri`.** El authorization server debe comparar la URI *exacta* con las registradas; sin comodines ni coincidencias por prefijo. La excepción son los clientes nativos con **loopback**: según [RFC 8252 §7.3](https://datatracker.ietf.org/doc/html/rfc8252#section-7.3), el puerto es efímero, así que el servidor debe aceptar cualquier puerto cuando host y ruta coinciden con la registrada. El RFC recomienda registrar la IP literal (`127.0.0.1` o `[::1]`) antes que `localhost` ([§8.3](https://datatracker.ietf.org/doc/html/rfc8252#section-8.3)). Y la spec de MCP añade que las redirect URIs deben ser `localhost` o HTTPS.

**Códigos de un solo uso.** Marca el código como usado de forma atómica al canjearlo y vida de segundos (en `accounts()`, 60 s). Si se presenta un código ya usado, OAuth recomienda además revocar los tokens que emitió.

**Secretos solo como hash.** Códigos, access tokens y refresh tokens se guardan hasheados (SHA-256 basta para valores aleatorios de alta entropía) y se comparan en tiempo constante. Un volcado de la base de datos no debe regalar credenciales.

**Audience del token.** Es el fallo más grave y más común. El MCP **debe** rechazar tokens que no estén emitidos para él (`aud`/`resource`) y **no debe aceptar ni reenviar** ningún otro token. Si tu MCP llama a una API de terceros, usa un token distinto emitido por ese tercero: la spec prohíbe el *token passthrough*.

**CORS.** Los clientes de escritorio no lo necesitan, pero los clientes que corren en el navegador (el MCP Inspector en su versión web, conectores web) sí: la PRM, el ASM, el endpoint de token y el de registro deben responder a `OPTIONS` y enviar `Access-Control-Allow-Origin`, y conviene exponer `WWW-Authenticate` con `Access-Control-Expose-Headers`. No abras CORS en el propio `/mcp` a cualquier origen sin pensarlo: es una protección distinta de la de origen (Nuxt MCP Toolkit, por ejemplo, rechaza por defecto los `Origin` que no sean loopback).

**Proxies y `x-forwarded-*`.** El `issuer` y el `resource` que publicas deben ser tu URL **pública** (`https://example.com`), no `http://localhost:3000`. Si los calculas con la `Host` de la petición detrás de Cloudflare, nginx o un balanceador sin `x-forwarded-proto` y `x-forwarded-host` fiables, publicarás un `issuer` que no coincide con la URL de la que se descargó el documento y el cliente lo descartará. Mejor fijar una URL pública por configuración (en el toolkit, `NUXT_PUBLIC_SITE_URL`): la cabecera `Host` la controla el cliente y no es una fuente de verdad.

**Por qué Google o GitHub no sirven directamente como authorization server MCP.** Son proveedores de *login* y de acceso a *su* API, no un authorization server pensado para tu MCP. Por lo general no cumplen lo que el cliente MCP exige: aceptar clientes desconocidos (sin DCR ni CIMD el cliente no puede obtener un `client_id`; y no vas a poder registrar el `redirect_uri` de cada cliente de cada usuario), emitir tokens cuya audience sea *tu* MCP (el token que da Google es para las APIs de Google) y publicar la metadata que busca el cliente. Esto depende de cada proveedor y cambia con el tiempo, así que contrástalo con su documentación. La solución no es abandonarlos, sino colocarlos **detrás** del authorization server: tu app (arquitecturas b o c) hace «Entrar con GitHub» como paso interno de login, y es tu authorization server quien habla con el cliente MCP.

**Otras trampas.**
- `state` ausente o sin verificar en tu propio cliente.
- Consentimiento sin protección CSRF o página de consentimiento embebible en un iframe (clickjacking): añade `X-Frame-Options: DENY`.
- CIMD y SSRF: descargar la URL del `client_id` es una petición saliente a una URL elegida por un tercero. Bloquea IP privadas, fija límites de tamaño y tiempo y no sigas redirecciones sin control.
- Mostrar el nombre del cliente como si estuviera verificado: con DCR o CIMD, `client_name` lo escribe el cliente.

## 6. Cómo probarlo

**Con `curl`**, de fuera hacia dentro:

```bash
# 1. El 401 y su cabecera
curl -i -X POST https://example.com/mcp
# HTTP/2 401
# www-authenticate: Bearer resource_metadata="https://example.com/.well-known/oauth-protected-resource/mcp", ...

# 2. La PRM
curl https://example.com/.well-known/oauth-protected-resource/mcp

# 3. El ASM del issuer que anuncia la PRM
curl https://auth.example.com/.well-known/oauth-authorization-server
# y si no existe, el de OpenID Connect
curl https://auth.example.com/.well-known/openid-configuration
```

Qué comprobar: que `resource` en la PRM coincide con la URL pública del MCP, que `issuer` en el ASM coincide con la URL de la que lo descargaste, que `code_challenge_methods_supported` incluye `S256` y que tras `curl` con un token de otra audience el MCP responde `401`.

**Con [MCP Inspector](https://github.com/modelcontextprotocol/inspector)** (`npx @modelcontextprotocol/inspector`): conecta con transporte *Streamable HTTP* a tu URL y usa su flujo guiado de autenticación OAuth, que muestra cada paso (descubrimiento, registro, autorización y token) y su resultado. Revisa los detalles de uso en su README, porque la interfaz puede cambiar entre versiones.

**Con clientes reales**: completa un login real, deja caducar el access token y comprueba el refresh en cada cliente que quieras soportar (Claude, Cursor, VS Code). Las pruebas unitarias con JWT locales no demuestran que tu pantalla de consentimiento ni el refresh funcionen de verdad.

## 7. Conclusión: qué elegir

```mermaid
flowchart TD
    S(["¿Qué arquitectura elijo?"]) --> Q1{"¿Ya usas Better Auth,<br/>Clerk, Okta o WorkOS?"}
    Q1 -->|"Sí"| A["a) Authorization server externo<br/>El MCP solo verifica JWT"]
    Q1 -->|"No"| Q2{"¿Tu app ya tiene login<br/>y usas Nuxt?"}
    Q2 -->|"Sí"| Q3{"¿Necesitas revocar<br/>un token concreto al instante?"}
    Q2 -->|"No"| Q4{"¿Puedes adoptar un<br/>proveedor externo?"}
    Q3 -->|"No"| B["b) accounts de Nuxt MCP Toolkit<br/>Revisa que usas la rama 1.x"]
    Q3 -->|"Sí"| C["c) Implementación propia<br/>con tablas y hash"]
    Q4 -->|"Sí"| A
    Q4 -->|"No"| C
```

- **Ya tienes un proveedor o lo vas a necesitar de todos modos** → **a)**. Es lo que menos código te deja. Pon tokens cortos y comprueba la audience.
- **Eres una app Nuxt con login propio y quieres lo mínimo** → **b)**. Es la ruta más corta de «mi app» a «Claude conectado». Acepta que no hay revocación por token, y recuerda que depende de la rama 1.x del toolkit.
- **Necesitas revocar al instante, auditar o ligar el acceso a tu sistema de claves** → **c)**, sabiendo que cada punto de la sección 5 es tuyo.

Sea cual sea la elección, lo que no negocia la spec es lo mismo: PRM en el MCP, `401` con `WWW-Authenticate`, PKCE con `S256`, `resource` en las dos peticiones y validación de audience al recibir el token.

## Fuentes

- [MCP — Authorization (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [Authorization Server Discovery](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/authorization-server-discovery), [Client Registration](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration) y [Security Considerations](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/security-considerations).
- [RFC 6750 — Bearer Token Usage](https://datatracker.ietf.org/doc/html/rfc6750)
- [RFC 7591 — Dynamic Client Registration](https://datatracker.ietf.org/doc/html/rfc7591)
- [RFC 7636 — PKCE](https://datatracker.ietf.org/doc/html/rfc7636)
- [RFC 8252 — OAuth 2.0 for Native Apps](https://datatracker.ietf.org/doc/html/rfc8252)
- [RFC 8414 — Authorization Server Metadata](https://datatracker.ietf.org/doc/html/rfc8414)
- [RFC 8707 — Resource Indicators](https://www.rfc-editor.org/rfc/rfc8707.html)
- [RFC 9207 — Issuer Identification](https://datatracker.ietf.org/doc/html/rfc9207)
- [RFC 9728 — Protected Resource Metadata](https://datatracker.ietf.org/doc/html/rfc9728)
- [OAuth Client ID Metadata Document (borrador)](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-client-id-metadata-document-00)
- [OAuth 2.1 (borrador del IETF)](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-v2-1-13)
- [Nuxt MCP Toolkit — OAuth](https://mcp-toolkit.nuxt.dev/1.x/authentication/oauth), [Your own accounts](https://mcp-toolkit.nuxt.dev/1.x/authentication/accounts) y [Providers](https://mcp-toolkit.nuxt.dev/1.x/authentication/providers)
