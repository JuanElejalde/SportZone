# ⚽🎮 SportZone Dashboard

> **by Juan Elejalde**

Dashboard interactivo que combina datos en tiempo real de la **Premier League** y un buscador de **videojuegos**, construido con JavaScript vanilla.

## 🚀 Demo

Abre `index.html` con Live Server en VS Code.

## 🛠️ Tecnologías

- **JavaScript** (ES6+, async/await, fetch)
- **HTML5 + CSS3**
- **API-Football** — Tabla de posiciones, partidos y goleadores de la Premier League
- **RAWG API** — Base de datos de videojuegos con más de 500,000 juegos

## ✨ Funcionalidades

### ⚽ Premier League
- Tabla de posiciones en tiempo real
- Indicadores visuales: Champions League, Europa League, descenso
- Partidos en vivo y próximos partidos de la semana
- Top 5 goleadores de la temporada

### 🎮 Videojuegos
- Explorar juegos populares
- Buscador por nombre
- Filtros por género (Acción, Deportes, RPG, Shooter)
- Modal con detalle de cada juego (rating, géneros, descripción)

## 📁 Estructura

```
sportzone/
├── index.html    # Estructura HTML
├── style.css     # Estilos y diseño
├── app.js        # Lógica y consumo de APIs
└── README.md     # Documentación
```

## 🔑 APIs utilizadas

| API | Endpoint base | Plan |
|-----|--------------|------|
| API-Football | `v3.football.api-sports.io` | Free (100 req/día) |
| RAWG | `api.rawg.io/api` | Free (20,000 req/mes) |

## 👨‍💻 Autor

**Juan Elejalde** — Proyecto de portafolio · Plan QA Automation / Frontend Junior · Semana 2-3
