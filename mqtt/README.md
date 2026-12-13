# Broker MQTT

Le broker est Mosquitto. Son fichier de configuration est `mosquitto.conf` : il écoute sur le port TCP 1883 et accepte les connexions du réseau local pour le TP.

Depuis la racine du dépôt, démarrez-le dans un terminal dédié :

```powershell
cd .\mqtt
& "C:\Program Files\mosquitto\mosquitto.exe" -c ".\mosquitto.conf" -v
```

Laissez ce terminal ouvert. Le PC Fog se connecte à `mqtt://127.0.0.1:1883`. Les ESP32 se connectent au broker via l'IP du PC 2 ; dans Wokwi PC 2, `host.wokwi.internal` désigne le PC qui exécute la passerelle privée.

Topics du projet : `parking/place/+/state`, `parking/barrier/command`, `parking/barrier/state`. Les contenus et sens des échanges sont décrits dans le README à la racine.
