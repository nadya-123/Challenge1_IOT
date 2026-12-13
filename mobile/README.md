# Application mobile

L'application Expo reçoit par WebSocket l'état des deux places, la synthèse du parking et la position de la barrière. Le bouton envoie une commande au Fog.

## Configuration et lancement

Copiez `.env.example` en `.env`, puis remplacez l'adresse par l'IPv4 du PC Fog (PC 2) :

```env
EXPO_PUBLIC_WS_URL=ws://192.168.1.250:3001/ws
```

Depuis la racine du dépôt :

```powershell
cd .\mobile
npm install
npx expo start --lan
```

Ouvrez le projet dans Expo Go avec le QR code. Le téléphone et le PC Fog doivent être sur le même réseau. Après toute modification de `.env`, redémarrez Expo. Ne partagez pas le fichier `.env`; il est ignoré par Git.
