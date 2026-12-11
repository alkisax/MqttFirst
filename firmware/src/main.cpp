#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h>
#include "secrets.h"

const char *mqttServer = "10.46.209.241"; // Η IP του υπολογιστή που φιλοξενεί τον Aedes
const int mqttPort = 1883;                // Η θύρα του MQTT broker

WiFiClient wifiClient;               // Διαχειρίζεται την TCP σύνδεση.
PubSubClient mqttClient(wifiClient); // Διαχειρίζεται το πρωτόκολλο MQTT χρησιμοποιώντας την TCP σύνδεση.

const int ledPin = 2;

void callback(char *topic, byte *payload, unsigned int length)
{
  Serial.print("Topic: ");
  Serial.println(topic);

  Serial.print("Message: ");

  for (unsigned int i = 0; i < length; i++)
  {
    Serial.print((char)payload[i]);
  }

  Serial.println();
  digitalWrite(ledPin, !digitalRead(ledPin));
}

void setup()
{
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi connected");
  Serial.println(WiFi.localIP());

  mqttClient.setServer(mqttServer, mqttPort);

  mqttClient.setCallback(callback);

  if (mqttClient.connect("ESP32-01")) // Επιχειρεί σύνδεση στον broker. Το ESP32-01 είναι το μοναδικό Client ID της συσκευής.
  {
    Serial.println("MQTT connected");
    mqttClient.subscribe("hello");
  }
  else
  {
    Serial.println("MQTT connection failed");
    Serial.println(mqttClient.state());
  }
}

void loop()
{
  mqttClient.loop();
}