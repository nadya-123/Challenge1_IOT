# Smart Parking

Smart Parking est un projet IoT de surveillance de places de stationnement. Deux capteurs à ultrasons connectés à un ESP32 détectent si les places P01 et P02 sont libres ou occupées. Les états sont envoyés par MQTT à un serveur Fog, qui les expose à des clients via WebSocket et une API HTTP.

## Fonctionnement

1. L’ESP32 mesure la distance de chaque place avec un capteur HC-SR04.
2. Une place est considérée comme occupée lorsque la distance mesurée est inférieure à 50 cm.
3. Des LED rouge et verte indiquent l’état de chaque place.
4. L’ESP32 publie les états sur le broker MQTT.
5. Le serveur Fog reçoit les messages et diffuse l’état du parking en temps réel par WebSocket. Il fournit aussi des routes HTTP pour consulter l’état et vérifier la santé du serveur.

Le serveur Fog accepte également des commandes d’ouverture et de fermeture de barrière par WebSocket, puis les transmet sur MQTT.

## Organisation du projet

```text
.
├── esp32/
│   └── pc1_places/       # ESP32, capteurs HC-SR04 et LED des places
├── fog/
│   ├── server.js         # Serveur HTTP, WebSocket et passerelle MQTT
│   └── package.json
├── .gitignore
└── README.md
```

## Matériel et broches de l’ESP32

| Élément | Broches ESP32 |
| --- | --- |
| HC-SR04 de P01 — TRIG / ECHO | GPIO 5 / GPIO 18 |
| HC-SR04 de P02 — TRIG / ECHO | GPIO 17 / GPIO 16 |
| LED rouge / verte de P01 | GPIO 19 / GPIO 21 |
| LED rouge / verte de P02 | GPIO 22 / GPIO 23 |

Le schéma de câblage Wokwi se trouve dans `esp32/pc1_places/diagram.json`.

## Communication MQTT

| Topic | Émetteur → destinataire | Contenu |
| --- | --- | --- |
| `parking/place/P01/state` et `parking/place/P02/state` | ESP32 → Fog | JSON, par exemple `{"etat":"LIBRE","distance":52.4}` ; QoS 1, message conservé |
| `parking/barrier/command` | Fog → contrôleur de barrière | `OUVRIR` ou `FERMER` ; QoS 1 |
| `parking/barrier/state` | Contrôleur de barrière → Fog | `OUVERTE` ou `FERMEE` |

## Serveur Fog

Le serveur utilise MQTT à l’adresse `mqtt://127.0.0.1:1883` par défaut. Les variables `MQTT_URL`, `MQTT_TOPIC_ROOT` et `PORT` permettent de modifier respectivement l’adresse du broker, la racine des topics et le port HTTP (3000 par défaut).

- WebSocket temps réel : `ws://IP_DU_SERVEUR:3000/ws`
- État du parking : `http://IP_DU_SERVEUR:3000/api/parking`
- Santé du serveur : `http://IP_DU_SERVEUR:3000/api/sante`

Pour envoyer une commande de barrière par WebSocket, le client transmet par exemple `{"type":"barrier","command":"OUVRIR"}`. La commande `FERMER` est aussi acceptée.

## Démarrage

### 1. Lancer le broker MQTT

Installer Mosquitto, puis démarrer le broker sur le port 1883. Le serveur Fog et l’ESP32 doivent pouvoir s’y connecter.

### 2. Lancer le serveur Fog

Depuis le dossier du projet :

```powershell
cd fog
npm install
npm start
```

Pour utiliser un broker sur une autre machine, définir son adresse avant le démarrage :

```powershell
$env:MQTT_URL = "mqtt://192.168.1.250:1883"
npm start
```

### 3. Démarrer la simulation ESP32

Ouvrir `esp32/pc1_places` dans VS Code avec PlatformIO, compiler avec `pio run`, puis démarrer la simulation avec l’extension Wokwi. Dans `src/main.cpp`, régler `MQTT_HOST` sur l’adresse du broker. Pour Wokwi, activer la passerelle privée afin que la simulation puisse joindre le réseau local.

## Configuration réseau

Le code ESP32 utilise actuellement le réseau de simulation `Wokwi-GUEST` et le broker `192.168.1.250`. Pour une carte physique, remplacer `WIFI_SSID` et `WIFI_PASS` par les identifiants du Wi-Fi, et configurer `MQTT_HOST` avec l’adresse du broker.

Le broker doit être accessible depuis les appareils du projet. Ne pas exposer un broker configuré sans authentification à Internet.
