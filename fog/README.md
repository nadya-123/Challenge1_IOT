# Serveur Fog — Smart Parking

Le serveur Fog fait le lien entre le broker MQTT et les clients du projet. Il reçoit les états des places, conserve leur dernière valeur en mémoire, puis diffuse une vue du parking en temps réel par WebSocket. Il expose aussi deux routes HTTP de diagnostic et transmet les commandes de barrière reçues par WebSocket vers MQTT.

## Prérequis

- Node.js 18 ou une version ultérieure
- Un broker MQTT, par exemple Mosquitto, accessible depuis le serveur Fog

## Installation et démarrage

Depuis ce dossier (`fog`) :

```powershell
npm install
npm start
```

Par défaut, le serveur se connecte à `mqtt://127.0.0.1:1883` et écoute sur le port `3000`.

### Configuration

| Variable | Valeur par défaut | Description |
| --- | --- | --- |
| `MQTT_URL` | `mqtt://127.0.0.1:1883` | Adresse du broker MQTT |
| `MQTT_TOPIC_ROOT` | `parking` | Racine des topics MQTT |
| `PORT` | `3000` | Port HTTP et WebSocket |

Exemple PowerShell pour utiliser un broker sur une autre machine :

```powershell
$env:MQTT_URL = "mqtt://192.168.1.250:1883"
$env:PORT = "3000"
npm start
```

Le port du broker doit être accessible depuis le Fog. Si un client se connecte depuis un autre appareil, le port `3000` doit aussi être accessible sur le réseau local.

## Routes HTTP

| Route | Réponse |
| --- | --- |
| `GET /api/parking` | État courant des places, nombre de places libres, état de la barrière et date de mise à jour |
| `GET /api/sante` | Statut du serveur, état de la connexion MQTT et nombre de places suivies |

Exemple : `http://IP_DU_SERVEUR:3000/api/parking`.

## WebSocket

Les clients se connectent à :

```text
ws://IP_DU_SERVEUR:3000/ws
```

À la connexion, le serveur envoie immédiatement un instantané JSON. Le même type d’instantané est diffusé lorsqu’un état MQTT valide est reçu. Il contient notamment `places`, `libres`, `total`, `connu`, `complet`, `barrier` et `actualise`.

Pour demander l’ouverture ou la fermeture de la barrière, envoyer un message JSON :

```json
{"type":"barrier","command":"OUVRIR"}
```

`command` accepte `OUVRIR` ou `FERMER`. Le serveur publie la commande sur MQTT et répond par un accusé `command_ack`, ou par un message `error` si la commande ne peut pas être envoyée.

## Topics MQTT utilisés

La racine est `parking` par défaut et peut être modifiée avec `MQTT_TOPIC_ROOT`.

| Topic | Sens | Contenu attendu |
| --- | --- | --- |
| `parking/place/P01/state` | ESP32 → Fog | JSON avec `etat` (`LIBRE` ou `OCCUPEE`) et éventuellement `distance` |
| `parking/place/P02/state` | ESP32 → Fog | Même format que P01 |
| `parking/barrier/command` | Fog → contrôleur de barrière | `OUVRIR` ou `FERMER` |
| `parking/barrier/state` | Contrôleur de barrière → Fog | `OUVERTE` ou `FERMEE` |

Le Fog s’abonne aux topics d’état des places et de la barrière avec QoS 1. Les états inconnus ou mal formés des places ne remplacent pas les dernières valeurs valides.

## Dépannage

- Vérifier que Mosquitto fonctionne et que `MQTT_URL` pointe vers la bonne adresse.
- Consulter le terminal du serveur : il affiche la connexion MQTT et les erreurs éventuelles.
- Si le client ne se connecte pas, vérifier l’adresse IP du Fog, le port `3000` et l’accès réseau.
- La valeur de départ d’une place est `HORS_LIGNE` tant qu’aucun état valide n’a été reçu ; la barrière commence à `INCONNUE`.
