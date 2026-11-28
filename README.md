# MinaLife

A low-poly 3D island life simulation game built for the browser.

## Development

MinaLife uses HTML, CSS, JavaScript and Three.js. The first prototype focuses on the island scene and camera controls. It is designed to remain lightweight and to grow feature by feature.

### Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser.

Three.js is loaded from jsDelivr, so an internet connection is currently required.

## Current prototype

- Low-poly island surrounded by water
- Worn central plaza and an old fountain
- Trees, rocks and simple terrain decoration
- Drag to rotate the camera
- Mouse wheel / trackpad to zoom
- Camera reset and pause controls
- Responsive desktop and mobile HUD

## Planned systems

- Island naming and resident creation
- Resident homes and placement
- Real-time clock and simulation speed
- Resident needs, personality and relationships
- Shops, food, clothes and island economy
- Weather, seasons and events
- IndexedDB save data

## Project structure

```text
MinaLife/
├── index.html
├── style.css
├── main.js
├── assets/
├── data/
└── .github/workflows/deploy.yml
```
