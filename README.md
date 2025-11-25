# AgroGanado 360 — Prototipo (Front-End)

SPA prototipo para validar concepto de Producción + Financiamiento Ganadero (trazabilidad climática). Todo simulado en front-end con JSON + LocalStorage.

Requisitos

- Node 18+ / 20 recomendado

Instalación

1. npm ci
2. npm run dev

Build

- npm run build (salida en /dist)

Reset de datos

- Borrar las claves en LocalStorage que comienzan con ag360:
- Abrir DevTools → Application → Local Storage → borrar entradas ag360:animals, ag360:projects, etc.