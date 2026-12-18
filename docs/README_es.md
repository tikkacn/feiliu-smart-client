<h1 align="center">
  <img src="../src-tauri/icons/icon.png" alt="Clash" width="128" />
  <br>
  Continuación de <a href="https://github.com/zzzgydi/clash-verge">Clash Verge</a>
  <br>
</h1>

<h3 align="center">
Una interfaz gráfica para Clash Meta construida con <a href="https://github.com/tauri-apps/tauri">Tauri</a>.
</h3>

<p align="center">
  Idiomas:
  <a href="./README_en.md">English</a> ·
  <a href="./README_es.md">Español</a> ·
  <a href="./README_fa.md">فارسی</a> ·
  <a href="./README_ja.md">日本語</a> ·
  <a href="./README_ko.md">한국어</a> ·
  <a href="./README_pt.md">Português</a> ·
  <a href="./README_ru.md">Русский</a> ·
  <a href="../README.md">简体中文</a>
</p>

## Vista previa

| Oscuro                              | Claro                               |
| ----------------------------------- | ----------------------------------- |
| ![Vista oscura](./preview_dark.png) | ![Vista clara](./preview_light.png) |

## Instalación

Visita la [página de lanzamientos](https://github.com/clash-verge-rev/clash-verge-rev/releases) y descarga el instalador que corresponda a tu plataforma.<br>
Ofrecemos paquetes para Windows (x64/x86), Linux (x64/arm64) y macOS 11+ (Intel/Apple).

#### Cómo elegir el canal de lanzamiento

| Canal       | Descripción                                                                    | Enlace                                                                                 |
| :---------- | :----------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| Stable      | Compilaciones oficiales de alta fiabilidad; ideales para el uso diario.        | [Release](https://github.com/clash-verge-rev/clash-verge-rev/releases)                 |
| Alpha (EOL) | Compilaciones heredadas usadas para validar el flujo de publicación.           | [Alpha](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/alpha)         |
| AutoBuild   | Compilaciones continuas para pruebas y retroalimentación. Espera cambios beta. | [AutoBuild](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/autobuild) |

#### Guías de instalación y preguntas frecuentes

Consulta la [guía del cliente Feiliu](https://guide.tikka.cn) para encontrar los pasos de instalación, solución de problemas y preguntas frecuentes.

### Canal de Telegram

Los tutoriales, las descargas y las instrucciones de uso están disponibles en la [guía del cliente Feiliu](https://guide.uutec.net).

### ⚡️ [Anyuse — Búsqueda global, seguimiento de redes sociales y API multimodales para agentes de IA, todo en un solo lugar](https://anyuse.app/?utm_source=clash-verge-rev)

> Para usar la IA del extranjero, el acceso a la red es solo el primer paso — lo más molesto es que cada herramienta extranjera exige su propio registro, superar controles de riesgo, vincular una tarjeta en divisa extranjera y pagar una suscripción mensual. Con una sola cuenta de Anyuse, conecta todas esas capacidades externas a tu Agent de una vez.

- 📡 **Seguimiento de redes sociales chinas e internacionales y lectura de contenido**: sin mantener cuentas ni pelearte con los sistemas antiscraping, sigue directamente la actividad de cuentas, publicaciones, comentarios y tendencias de **X (Twitter), YouTube, TikTok, Instagram**, así como de **Xiaohongshu, Douyin y las cuentas oficiales de WeChat**.
- 🌐 **Búsqueda web en tiempo real y extracción de páginas**: reúne las capacidades de búsqueda y análisis web de **Google, Exa, Tavily, Firecrawl, Jina** y otros (el catálogo de capacidades se actualiza continuamente), para que la IA obtenga en todo momento información pública de primera mano.
- 🎨 **Acceso unificado a los principales modelos de imagen, vídeo y multimodales**: un único punto de entrada para modelos multimodales como **GPT Image, Flux, Seedream, Kling, Seedance**, además de síntesis y transcripción de voz, conversión de documentos y OCR — sin tener que contratar membresías en todas partes.
- 🔌 **Compatibilidad nativa con MCP / CLI / HTTP API**: una sola línea de configuración conecta directamente con clientes populares como **Claude Code, Codex, Cursor, Claude.ai, Cherry Studio, OpenClaw**; también admite @anyuse/cli y una API estándar para integrarlo en scripts.
- 💳 **Recarga con Alipay / WeChat, pago por uso sin acumular cuotas mensuales**: olvídate de la barrera de las tarjetas en divisa extranjera y del montón de suscripciones sin usar — un único saldo del que solo se descuenta lo que consumes; cada llamada se cotiza por adelantado, con presupuesto por llamada y límite de gasto por API Key, para que el Agent no agote tu saldo.
- 🎁 **Los nuevos usuarios reciben 1 USD de crédito de prueba gratis al registrarse y verificar su correo** — primero hazlo funcionar, luego recarga: 👉 [Probar Anyuse ahora](https://anyuse.app/?utm_source=clash-verge-rev)

---

## Funciones

- Basado en Rust de alto rendimiento y en el framework Tauri 2
- Incluye el núcleo integrado [Clash.Meta (mihomo)](https://github.com/MetaCubeX/mihomo) y permite cambiar al canal `Alpha`
- Interfaz limpia y elegante con controles de color de tema, iconos de grupos proxy/bandeja y `CSS Injection`
- Gestión avanzada de perfiles (herramientas Merge y Script) con sugerencias de sintaxis para configuraciones
- Control del proxy del sistema, modo guardián y soporte para `TUN` (adaptador de red virtual)
- Editores visuales para nodos y reglas
- Copias de seguridad y sincronización mediante WebDAV

### Preguntas frecuentes

Visita la [guía del cliente Feiliu](https://guide.tikka.cn) para obtener instrucciones específicas por plataforma.

### Donaciones

[Apoya el desarrollo de Clash Verge Rev](https://github.com/sponsors/clash-verge-rev)

## Desarrollo

Consulta [CONTRIBUTING.md](../CONTRIBUTING.md) para conocer las pautas de contribución.

Después de instalar todos los requisitos de **Tauri**, ejecuta el entorno de desarrollo con:

```shell
pnpm i
pnpm run prebuild
pnpm dev
```

## Contribuciones

Se agradecen los issues y pull requests.

## Agradecimientos

Clash Verge Rev se basa en, o se inspira en, los siguientes proyectos:

- [zzzgydi/clash-verge](https://github.com/zzzgydi/clash-verge): Interfaz gráfica para Clash basada en Tauri. Compatible con Windows, macOS y Linux.
- [tauri-apps/tauri](https://github.com/tauri-apps/tauri): Construye aplicaciones de escritorio más pequeñas, rápidas y seguras con un frontend web.
- [Dreamacro/clash](https://github.com/Dreamacro/clash): Túnel basado en reglas escrito en Go.
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): Túnel basado en reglas escrito en Go.
- [Fndroid/clash_for_windows_pkg](https://github.com/Fndroid/clash_for_windows_pkg): Interfaz de Clash para Windows y macOS.
- [vitejs/vite](https://github.com/vitejs/vite): Herramientas de frontend de nueva generación con una experiencia rapidísima.

## Licencia

Licencia GPL-3.0. Consulta el [archivo de licencia](../LICENSE) para más detalles.
