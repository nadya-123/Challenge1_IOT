// Passerelle Fog : MQTT (ESP32) <-> WebSocket (application mobile).
const express = require('express');
const cors = require('cors');
const mqtt = require('mqtt');
const { WebSocketServer, WebSocket } = require('ws');
const http = require('http');

const PORT = Number(process.env.PORT) || 3000;
const MQTT_URL = process.env.MQTT_URL || 'mqtt://127.0.0.1:1883';
const ROOT = process.env.MQTT_TOPIC_ROOT || 'parking';
const ids = ['P01', 'P02'];
const state = {
  places: Object.fromEntries(ids.map(id => [id, { id, etat: 'HORS_LIGNE', distance: null, maj: null }])),
  barrier: 'INCONNUE', actualise: null,
};

const app = express();
app.use(cors());
app.use(express.json());
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
function snapshot() {
  const libres = Object.values(state.places).filter(p => p.etat === 'LIBRE').length;
  const connu = Object.values(state.places).every(p => p.etat === 'LIBRE' || p.etat === 'OCCUPEE');
  return { type: 'state', places: Object.values(state.places), libres, total: ids.length, connu,
    complet: connu && libres === 0, barrier: state.barrier, actualise: state.actualise };
}
function broadcast() {
  const message = JSON.stringify(snapshot());
  for (const client of wss.clients) if (client.readyState === WebSocket.OPEN) client.send(message);
}
wss.on('connection', socket => {
  socket.send(JSON.stringify(snapshot()));
  socket.on('message', raw => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg.type === 'barrier' && ['OUVRIR', 'FERMER'].includes(msg.command)) {
        if (!mqttClient.connected) {
          socket.send(JSON.stringify({ type: 'error', message: 'Broker MQTT deconnecte' }));
          return;
        }
        mqttClient.publish(`${ROOT}/barrier/command`, msg.command, { qos: 1, retain: false }, err => {
          if (socket.readyState !== WebSocket.OPEN) return;
          if (err) socket.send(JSON.stringify({ type: 'error', message: 'Echec de publication MQTT' }));
          else {
            console.log(`Commande barriere publiee : ${msg.command}`);
            socket.send(JSON.stringify({ type: 'command_ack', command: msg.command }));
          }
        });
      }
    } catch { socket.send(JSON.stringify({ type: 'error', message: 'Commande invalide' })); }
  });
});

const mqttClient = mqtt.connect(MQTT_URL, { reconnectPeriod: 2000, clientId: `parking-fog-${process.pid}` });
mqttClient.on('connect', () => {
  console.log(`MQTT connecte : ${MQTT_URL}`);
  mqttClient.subscribe([`${ROOT}/place/+/state`, `${ROOT}/barrier/state`], { qos: 1 });
});
mqttClient.on('error', err => console.error('MQTT :', err.message));
mqttClient.on('message', (topic, payload) => {
  const value = payload.toString();
  const match = topic.match(new RegExp(`^${ROOT}/place/(P01|P02)/state$`));
  if (match) {
    let data;
    try { data = JSON.parse(value); } catch { data = { etat: value }; }
    if (!['LIBRE', 'OCCUPEE'].includes(data.etat)) return;
    state.places[match[1]] = { id: match[1], etat: data.etat,
      distance: Number.isFinite(Number(data.distance)) ? Number(data.distance) : null,
      maj: new Date().toISOString() };
  } else if (topic === `${ROOT}/barrier/state` && ['OUVERTE', 'FERMEE'].includes(value)) {
    state.barrier = value;
  } else return;
  state.actualise = new Date().toISOString();
  broadcast();
});

app.get('/api/parking', (_req, res) => res.json(snapshot()));
app.get('/api/sante', (_req, res) => res.json({ statut: 'ok', mqtt: mqttClient.connected, places: ids.length }));
server.listen(PORT, '0.0.0.0', () => console.log(`Fog HTTP :${PORT} | WebSocket ws://<IP_PC>:${PORT}/ws`));
process.on('SIGINT', () => { mqttClient.end(); server.close(() => process.exit(0)); });
