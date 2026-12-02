# Sistema de diseño · AMP Sistema de Gestión Operativa

## Mundo
La sala de operaciones de una base: pantallas oscuras, planos tácticos y datos en monoespaciada. El papel aparece solo en el expediente del proyecto, como un dossier.

## Color (src/styles/tokens.css)
| Token | Valor | Uso |
|---|---|---|
| carbón | #0f1210 · #161a16 · #1e231e | Fondo, paneles, superficies elevadas |
| línea | #2c332b · #3d463b | Bordes y separadores |
| oliva | #4b5320 · #8a9466 | Estructuras, avatares, acentos secundarios |
| hueso | #e9e4d4 · #b9b4a3 | Texto principal y secundario |
| señal | #ff5b1f | Solo acciones principales, selección y alertas |
| estados | ok #8fbf7f · aviso #e0b341 · alerta #f08a3c · peligro #f0614f | Siempre con su texto |
| papel | #efe9d8 · #e3dcc6 · tinta #1b1d18 | Expediente |

## Tipografía (alojada en el proyecto con @fontsource)
- **Big Shoulders Stencil Display 800:** el emblema, los sellos y los números de sprint.
- **Big Shoulders Display 600/800:** títulos de página y de sección, en mayúsculas.
- **IBM Plex Sans 400/500/600:** toda la interfaz (etiquetas, botones, texto).
- **IBM Plex Mono 400/500:** identificadores y datos (RF-14, CU-14, N/S, matrículas, fechas del registro, traza).

## Forma
- Esquinas casi rectas (2 px). Bordes de 1 px; sin sombras salvo en paneles flotantes.
- Iconos propios de trazo 1,6 px; piezas del kit dibujadas a mano en rejilla de 64.
- Retícula topográfica de 48 px de fondo.

## Movimiento
- Un solo momento con autoría: el emblema se dibuja como una plantilla de pintura y vuela a la barra (solo la primera vez por sesión).
- Transiciones de 180 ms con salida exponencial; edificios que se elevan 5 px; piezas del kit que encajan al entregarse.
- Con «reducir movimiento», todo pasa a 1 ms.

## Referentes de nivel
Anduril (contundencia monocroma), su interfaz Lattice (mapa táctico oscuro, datos en monoespaciada) y Palantir (sobriedad técnica). Marcan el nivel; la identidad es la de la agencia del caso.
