#include <Arduino.h>
#include <WiFi.h>
#include <MQTT.h>

const char* WIFI_SSID = "Wokwi-GUEST";
const char* WIFI_PASS = "";
const char* MQTT_HOST = "192.168.1.250";
const int MQTT_PORT = 1883;
const char* ROOT = "parking";
WiFiClient net;
MQTTClient mqtt(256);

struct Spot { const char* id; int trig; int echo; int red; int green; bool occupied; bool sent; };
Spot spots[] = {{"P01", 5, 18, 19, 21, false, false}, {"P02", 17, 16, 22, 23, false, false}};
unsigned long lastRead = 0;

float distanceCm(const Spot& s) {
  digitalWrite(s.trig, LOW); delayMicroseconds(3);
  digitalWrite(s.trig, HIGH); delayMicroseconds(10); digitalWrite(s.trig, LOW);
  const unsigned long duration = pulseIn(s.echo, HIGH, 30000);
  return duration ? duration * 0.0343f / 2.0f : 999.0f;
}

void publishSpot(Spot& s, float cm) {
  char topic[64], payload[96];
  snprintf(topic, sizeof(topic), "%s/place/%s/state", ROOT, s.id);
  snprintf(payload, sizeof(payload), "{\"etat\":\"%s\",\"distance\":%.1f}", s.occupied ? "OCCUPEE" : "LIBRE", cm);
  mqtt.publish(topic, payload, true, 1);
  Serial.printf("%s %s (%.1f cm)\n", s.id, s.occupied ? "OCCUPEE" : "LIBRE", cm);
}

void reconnect() {
  while (!mqtt.connected()) {
    if (mqtt.connect("smartparking-pc1")) {
      Serial.println("MQTT connecte");
      for (auto& s : spots) s.sent = false;
    } else {
      Serial.println("Connexion MQTT echouee, nouvel essai");
      for (int i = 0; i < 20; i++) { mqtt.loop(); delay(100); }
    }
  }
}

void setup() {
  Serial.begin(115200);
  for (auto& s : spots) { pinMode(s.trig, OUTPUT); pinMode(s.echo, INPUT); pinMode(s.red, OUTPUT); pinMode(s.green, OUTPUT); }
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(250);
  mqtt.begin(MQTT_HOST, MQTT_PORT, net);
  mqtt.setKeepAlive(60);
  mqtt.setWill("parking/place/P01/state", "{\"etat\":\"HORS_LIGNE\"}", true, 1);
}

void loop() {
  if (!mqtt.connected()) reconnect();
  mqtt.loop();
  if (millis() - lastRead < 250) return;
  lastRead = millis();
  for (auto& s : spots) {
    const float cm = distanceCm(s);
    const bool next = cm < 50.0f;
    digitalWrite(s.red, next ? HIGH : LOW);
    digitalWrite(s.green, next ? LOW : HIGH);
    const bool changed = next != s.occupied;
    s.occupied = next;
    if (!s.sent || changed) { publishSpot(s, cm); s.sent = true; }
  }
}