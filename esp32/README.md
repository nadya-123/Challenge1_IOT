# Simulations ESP32

Les deux simulations sont des projets PlatformIO indépendants. Ouvrez le sous-dossier concerné dans VS Code, lancez `pio run`, puis **Wokwi: Start Simulator**.

## PC 1 — `pc1_places`

- Deux HC-SR04 mesurent P01 et P02 ; seuil d'occupation : distance inférieure à 20 cm.
- Quatre LED indiquent l'état de chaque place : rouge occupée, verte libre.
- Publie les changements vers le broker PC 2 sur `parking/place/P01/state` et `parking/place/P02/state`.
- Dans Wokwi, activez la passerelle privée. `MQTT_HOST` pointe vers l'IP LAN du PC 2.

## PC 2 — `pc2_acces`

- S'abonne aux deux états de place et compte les places libres.
- LCD I2C : SDA GPIO 21, SCL GPIO 22, adresse `0x27`.
- LED globales : rouge quand les deux places sont occupées ; verte quand au moins une est libre.
- Servo GPIO 18 : `OUVRIR` le met à 90°, `FERMER` le remet à 0°.
- S'abonne à `parking/barrier/command` et publie sur `parking/barrier/state`.
- Le broker étant sur ce PC, Wokwi utilise `host.wokwi.internal` avec la passerelle privée.

Les broches des capteurs et LED de PC 1 sont listées dans `pc1_places/src/main.cpp` et dessinées dans son `diagram.json`.
