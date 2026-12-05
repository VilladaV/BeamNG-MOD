# BeamNG-Mods

Galería web minimalista estilo Pinterest para visualizar tu colección local de mods de **BeamNG.drive** y **GP Bikes** dividida en **Autos**, **Motos** y **Mapas**.

🌐 **Sitio en vivo (Firebase Hosting)**: https://beamng-mods-villadav-2026.web.app

## Características principales

- **Encabezado caricaturesco animado**: Título **BeamNG-Mods** con tipografía tipo cómic (`Rubik Bubbles` / `Fredoka`), contornos marcados, sombras 3D y animaciones fluidas letra por letra, acompañado de un selector minimalista entre **Autos**, **Motos** y **Mapas** y buscador rápido compacto.
- **Sección de Autos (439 vehículos: 402 mods + 37 vehículos oficiales base de BeamNG.drive)**: Cuadrícula masonry estilo Pinterest con proporciones variadas y fotografías reales (con contraparte real entre paréntesis para vehículos ficticios/base y galería multifoto por vehículo).
- **Sección de Motos (220 motos: 215 de GP Bikes + 5 de BeamNG.drive)**: Cuadrícula masonry con fotografías reales (incluyendo motos modificadas brasileñas mostradas con nombre real, año y su sobrenombre personalizado discretamente entre paréntesis, además de fotos buscadas con ese estilo).
- **Mercado Simulado TuCarro · BeamNG (acceso discreto en esquina inferior derecha)**: Tienda virtual inspirada en **TuCarro.com.co** en estilo cartoon con pestañas **Carros y Camionetas** y **Motos**, motor económico realista colombiano/internacional (rotación diaria automática de ~90–120 carros y ~45–50 motos, precios en COP, rarezas por marca, SOAT y Técnico-Mecánica según normativa colombiana —5/6 años en carros y 2 años en motos—, estado de llantas, kit de arrastre, pintura/interior/peritaje, filtros facetados incluyendo cilindraje y estilo de moto, saldo en COP y **Mi Garaje** unificado sincronizados en tiempo real con **Cloud Firestore**).
- **Sección de Mapas (129 mods)**:
  - **Mapa Mundial Cartoon interactivo sincronizado en la nube**: Panel desplegable dibujado con estética cómic/cartoon (océano con olas animadas, nubes flotantes, brújula, continentes coloridos con relieve 3D, zoom y paneo) donde puedes ubicar, arrastrar o inspeccionar cualquiera de los 129 mapas a tu gusto con sincronización en tiempo real mediante **Cloud Firestore** (`worldMap/sharedPins`) entre móvil, PC y otros dispositivos (más caché local en `localStorage`). Incluye botones rápidos para auto-ubicar los 66 mapas reales o esparcir creativamente los originales.
  - **Lugares del mundo real (66 mapas)**: Tarjeta dividida **50% fotografía real / 50% miniatura del juego** extraída directamente del archivo `.zip`.
  - **Mapas originales / ficticios (63 mapas)**: Tarjeta **100% con la miniatura del juego** extraída del archivo `.zip`.
  - **Inspección interna de `.zip`**: El generador de catálogo (`scripts/build_mods_catalog.py`) lee `levels/*/info.json` y `mod_info/*/info.json` dentro de cada archivo comprimido para identificar nombres y ubicaciones reales incluso cuando el nombre del `.zip` es abstracto.

## Comandos

```bash
# Instalar dependencias
npm install

# Desarrollo local
npm run dev

# Verificar tipos y compilar producción
npm run build

# Linter (oxlint)
npm run lint

# Previsualizar build de producción
npm run preview
```

### Regenerar catálogo de mods locales

```bash
python scripts/build_mods_catalog.py
```

Lee `C:\Users\ .. \AppData\Local\BeamNG\BeamNG.drive\current\mods` y `mods\repo`, actualiza `src/data/modsCatalog.json` y comprime las miniaturas locales en `public/thumbnails/`.

## Despliegue en Firebase

```bash
npm run build
npx -y firebase-tools@latest deploy --only firestore,hosting --project beamng-mods-villadav-2026
```

## Flujo Gitflow

- `main`: rama de producción etiquetada (`v1.0.0`, `v1.1.0`, `v1.2.0`, `v1.3.0`, `v1.4.0`, `v1.5.0`, `v1.6.0`, `v1.6.1`, `v1.7.0`).
- `develop`: rama de integración continua.
- `feature/*`: ramas por módulo (`feature/project-scaffold`, `feature/mods-data-pipeline`, `feature/cartoon-animated-header`, `feature/cars-pinterest-gallery`, `feature/maps-split-gallery`, `feature/cartoon-world-map`, `feature/firebase-cloud-deploy`, `feature/catalog-update-dec-2026`, `feature/vanilla-cars-and-tucarro`, `feature/tucarro-ai-car-profiles`, `feature/gpbikes-and-beamng-motos`) integradas con `--no-ff`.
- `release/*`: ramas de estabilización y preparación (`release/v1.0.0` a `release/v1.7.0`).
