#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <ESP32Servo.h>

const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
// Wokwi Private Gateway: le broker Mosquitto tourne sur ce meme PC.
const char* MQTT_HOST = "host.wokwi.internal";
const int MQTT_PORT = 1883;
const char* ROOT = "parking";
WiFiClient net;
PubSubClient mqtt(net);
LiquidCrystal_I2C lcd(0x27, 16, 2);
Servo barrier;
bool known[2] = {false, false};
bool occupied[2] = {false, false};
const int RED = 25, GREEN = 26, SERVO_PIN = 18;
bool barrierOpen = false;

void refreshDisplay() {
  const int free = (known[0] && !occupied[0]) + (known[1] && !occupied[1]);
  const bool complete = known[0] && known[1] && free == 0;
  digitalWrite(RED, complete ? HIGH : LOW); digitalWrite(GREEN, complete ? LOW : HIGH);
  lcd.clear(); lcd.setCursor(0, 0); lcd.print("Places libres: "); lcd.print(free);
  lcd.setCursor(0, 1); lcd.print("Barriere: "); lcd.print(barrierOpen ? "ouverte" : "fermee");
}
void publishBarrier() {
  const char* topic = "parking/barrier/state";
  const char* value = barrierOpen ? "OUVERTE" : "FERMEE";
  mqtt.publish(topic, value, true);
  Serial.printf("Etat barriere publie : %s\n", value);
  refreshDisplay();
}
void received(char* topic, byte* payload, unsigned int length) {
  char body[128]; const unsigned int n = min(length, (unsigned int)sizeof(body) - 1);
  memcpy(body, payload, n); body[n] = '\0';
  if (strcmp(topic, "parking/barrier/command") == 0) {
    Serial.printf("Commande barriere recue : %s\n", body);
    if (strcmp(body, "OUVRIR") == 0) { barrierOpen = true; barrier.write(90); publishBarrier(); }
    if (strcmp(body, "FERMER") == 0) { barrierOpen = false; barrier.write(0); publishBarrier(); }
    return;
  }
  int i = strstr(topic, "/P01/") ? 0 : strstr(topic, "/P02/") ? 1 : -1;
  if (i < 0) return;
  known[i] = strstr(body, "OCCUPEE") != nullptr;
  if (strstr(body, "LIBRE")) known[i] = true;
  occupied[i] = strstr(body, "OCCUPEE") != nullptr;
  refreshDisplay();
}
void reconnect() {
  while (!mqtt.connected()) {
    if (mqtt.connect("smartparking-pc2")) {
      Serial.println("MQTT connecte; abonnements actifs");
      mqtt.subscribe("parking/place/+/state", 1);
      mqtt.subscribe("parking/barrier/command", 1);
      publishBarrier();
    } else { Serial.printf("MQTT erreur %d, nouvel essai\n", mqtt.state()); delay(2000); }
  }
}
void setup() {
  Serial.begin(115200); pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT);
  Wire.begin(21, 22); lcd.init(); lcd.backlight();
  barrier.attach(SERVO_PIN, 500, 2400); barrier.write(0);
  WiFi.begin(WIFI_SSID, WIFI_PASS); while (WiFi.status() != WL_CONNECTED) delay(250);
  mqtt.setServer(MQTT_HOST, MQTT_PORT); mqtt.setCallback(received); mqtt.setBufferSize(256);
}
void loop() { if (!mqtt.connected()) reconnect(); mqtt.loop(); }
