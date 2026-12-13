# PC2 — Acces au parking

Ce dossier contient la documentation du module `pc2_acces` uniquement. Le programme tourne sur un ESP32 simule dans Wokwi. Il recoit les etats des places et les commandes de la barriere via MQTT, commande le servo et met a jour l'afficheur LCD et les LED.

## Fonctionnalites

- Ecoute les etats des places sur `parking/place/+/state`.
- Compte les places libres seulement apres reception de leur etat.
- Allume la LED rouge quand les deux places sont connues et occupees; la LED verte reste allumee dans les autres cas.
- Ecoute les commandes `OUVRIR` et `FERMER` sur `parking/barrier/command`.
- Place le servo a 90 degres pour ouvrir la barriere et a 0 degre pour la fermer.
- Publie `OUVERTE` ou `FERMEE` sur `parking/barrier/state`.
- Affiche le nombre de places libres et l'etat logique de la barriere sur le LCD.

## Connexions

| Composant | Broche ESP32 | Utilisation |
| --- | --- | --- |
| LCD I2C - SDA | GPIO 21 | Donnees I2C |
| LCD I2C - SCL | GPIO 22 | Horloge I2C |
| LED rouge | GPIO 25 | Parking complet |
| LED verte | GPIO 26 | Autres etats |
| Servo | GPIO 18 | Commande de la barriere |

Le LCD utilise l'adresse I2C `0x27`. Les composants partagent la masse (GND). Le schema complet se trouve dans `pc2_acces/diagram.json`.

## Configuration MQTT

- Wi-Fi Wokwi : SSID `Wokwi-GUEST`, sans mot de passe.
- Broker : `host.wokwi.internal`, port `1883`.
- La passerelle privee Wokwi doit etre active et le broker Mosquitto doit etre accessible depuis l'ordinateur hote.

| Direction | Topic | Contenu |
| --- | --- | --- |
| Abonnement | `parking/place/+/state` | Payload contenant `LIBRE` ou `OCCUPEE` |
| Abonnement | `parking/barrier/command` | `OUVRIR` ou `FERMER` |
| Publication | `parking/barrier/state` | `OUVERTE` ou `FERMEE` |

Les abonnements demandent le QoS 1. L'etat de la barriere est publie avec l'option MQTT retained afin qu'un nouvel abonne puisse recevoir la derniere valeur retenue. La publication utilise le QoS par defaut de PubSubClient.

## Compilation et simulation

1. Ouvrir `esp32/pc2_acces` dans VS Code.
2. Compiler le projet avec `pio run`.
3. Demarrer la passerelle privee Wokwi et le broker Mosquitto sur l'ordinateur hote.
4. Lancer **Wokwi: Start Simulator**.
5. Ouvrir le moniteur serie a `115200` bauds pour suivre les connexions et les commandes.

Pour tester, envoyer des etats de place contenant `LIBRE` ou `OCCUPEE`, puis publier `OUVRIR` et `FERMER` sur le topic de commande. Verifier le LCD, les LED, le servo et les messages serie.

## Notes sur le code et le materiel

- Le programme reconnait les etats de place en recherchant les mots `LIBRE` et `OCCUPEE` dans le payload; il ne decode pas le JSON avec un parseur.
- Tant que les deux etats des places ne sont pas connus, le programme ne considere pas le parking comme complet.
- En montage reel, ajouter une resistance en serie avec chaque LED. Alimenter le servo avec une source adaptee a son courant et relier sa masse a celle de l'ESP32.
