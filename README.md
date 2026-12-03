# Casino Navideño

Frontend React + Vite. No backend ni PostgreSQL: el estado del torneo se guarda en LocalStorage del navegador.

## Ejecutar

```bash
npm install
npm run dev
```

Abre la URL que indique Vite (normalmente http://localhost:5173).

## Compilar

```bash
npm run build
npm run preview
```

## Reglas implementadas

- Antes de cada partida se muestran las nueve cartas boca arriba; después se tapan y se mezclan.
- Cada mazo tiene 9 cartas: $100, $200, pase a la final y seis GAME OVER.
- Se elige una carta concreta del mazo; las cartas ya elegidas salen de la mesa hasta agotar las nueve.
- Al agotarse el mazo, se genera y mezcla otro conjunto de nueve cartas.
- Cada equipo comienza con dos vidas.
- Cada GAME OVER consume una vida; al perder la segunda vida, queda eliminado y su acumulado vuelve a cero.
- Cada premio se suma al acumulado del equipo.
- Los cuatro integrantes eligen por turnos.
- La carta de pase clasifica a la final.
- La final compara dos cartas distintas; gana quien elige el valor mayor.
- El premio mayor se configura al registrar equipos.
- Los equipos y el torneo se guardan en LocalStorage.

## Nota importante sobre el flujo de torneo

Esta primera entrega implementa una base funcional para administrar equipos, jugar y mostrar resultados en una sola computadora. La generación de rondas automáticas y la clasificación de varios ganadores se deben probar y ajustar con el formato exacto del torneo familiar antes de usarlo en vivo. Los datos se guardan solo en el navegador y no se sincronizan entre dispositivos.
