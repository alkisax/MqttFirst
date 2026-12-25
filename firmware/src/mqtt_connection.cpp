#include <Arduino.h>
#include "mqtt_connection.h"
#include "secrets.h"
#include "pins.h"
#include <WiFi.h> // την θέλουμε γιατι προσπαθεί να κάνει mqtt reconect αν χαθεί το wifi connection

// Η IP του υπολογιστή που φιλοξενεί τον Aedes - αργότερα θα αντικαταστήσουμε την IP με ένα domain name:
// const char *mqttServer = "10.46.209.241"; // mobile hotspot
// const char *mqttServer = "192.168.2.5"; // home wifi
const char *mqttServer = "iot-basic.portfolio-projects.space"; // hetzner
const int mqttPort = 8883;                                     // Η θύρα του MQTT broker

void callback(char *topic, byte *payload, unsigned int length)
{
  Serial.print("Topic: ");
  Serial.println(topic);

  Serial.print("Message: ");

  String message = "";

  // εδώ παραλαμβάνουμε το message payload που στέλνει ως buffer ο broker
  for (unsigned int i = 0; i < length; i++)
  {
    message += (char)payload[i];
  }

  Serial.println(message);

  // Επιλέγουμε το GPIO ανάλογα με το topic του MQTT μηνύματος
  int selectedPin;

  if (String(topic) == "esp32/led/builtin")
  {
    selectedPin = builtInLed;
  }
  else if (String(topic) == "esp32/gpio/18")
  {
    selectedPin = pin18;
  }
  else if (String(topic) == "esp32/gpio/19")
  {
    selectedPin = pin19;
  }
  else if (String(topic) == "esp32/gpio/23")
  {
    selectedPin = pin23;
  }
  else if (String(topic) == "esp32/gpio/25")
  {
    selectedPin = pin25;
  }
  else if (String(topic) == "esp32/gpio/26")
  {
    selectedPin = pin26;
  }
  else
  {
    return;
  }

  if (message == "ON")
  {
    digitalWrite(selectedPin, HIGH);
  }
  else if (message == "OFF")
  {
    digitalWrite(selectedPin, LOW);
  }
  else if (message == "TOGGLE")
  {
    // ⚠️ εδω κάνουμε toggle το pin
    digitalWrite(selectedPin, !digitalRead(selectedPin));
  }
}

// Διαχειρίζεται τη σύνδεση στον MQTT broker και τις εγγραφές στα topics.
void connectMqtt(PubSubClient &mqttClient)
{
  mqttClient.setServer(mqttServer, mqttPort);

  mqttClient.setCallback(callback); // Δεν εκτελεί τη συνάρτηση callback εκείνη τη στιγμή. Ενημερώνει τη βιβλιοθήκη PubSubClient ποια συνάρτηση πρέπει να εκτελέσει κάθε φορά που παραλαμβάνει ένα MQTT μήνυμα.

  if (mqttClient.connect("ESP32-01", mqttUsername, mqttPassword)) // Επιχειρεί σύνδεση στον broker. Το ESP32-01 είναι το μοναδικό Client ID της συσκευής. Εδω οριζουμε πρώτη φορά πως θα λέγετε η συσκευή μας
  {
    Serial.println("MQTT connected");
    mqttClient.subscribe("esp32/led/builtin");
    mqttClient.subscribe("esp32/gpio/18");
    mqttClient.subscribe("esp32/gpio/19");
    mqttClient.subscribe("esp32/gpio/23");
    mqttClient.subscribe("esp32/gpio/25");
    mqttClient.subscribe("esp32/gpio/26");
  }
  else
  {
    Serial.println("MQTT connection failed");
    Serial.println(mqttClient.state());
  }
}

// Ελέγχει αν έχει χαθεί η σύνδεση με τον MQTT broker.
// Επιχειρεί επανασύνδεση ανά 5 δευτερόλεπτα εφόσον υπάρχει σύνδεση Wi-Fi.
void reconnectMqtt(PubSubClient &mqttClient)
{
  static unsigned long lastAttempt = 0;

  if (WiFi.status() != WL_CONNECTED)
  {
    return;
  }

  if (!mqttClient.connected())
  {
    if (millis() - lastAttempt >= 5000)
    {
      lastAttempt = millis();

      Serial.println("Reconnecting to MQTT...");
      connectMqtt(mqttClient);
    }
  }
}