#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h> //- PubSubClient: Χρησιμοποιεί τον wifiClient για να επικοινωνεί μέσω του πρωτοκόλλου MQTT. Αντίστοιχο διαχωρισμό έχουμε και στο backend μεταξύ node:net και Aedes.
#include "secrets.h"

// Η IP του υπολογιστή που φιλοξενεί τον Aedes - αργότερα θα αντικαταστήσουμε την IP με ένα domain name:
// const char *mqttServer = "10.46.209.241"; // mobile hotspot
const char *mqttServer = "192.168.2.5";  // home wifi
const int mqttPort = 1883;                // Η θύρα του MQTT broker

WiFiClient wifiClient;               // Διαχειρίζεται την TCP σύνδεση.
PubSubClient mqttClient(wifiClient); // Διαχειρίζεται το πρωτόκολλο MQTT χρησιμοποιώντας την TCP σύνδεση.

const int ledPin = 2;

void callback(char *topic, byte *payload, unsigned int length)
{
  Serial.print("Topic: ");
  Serial.println(topic);

  Serial.print("Message: ");

  // εδώ παραλαμβάνουμε το message payload που στέλνει ως buffer ο broker
  for (unsigned int i = 0; i < length; i++)
  {
    Serial.print((char)payload[i]);
  }

  Serial.println();
  // ⚠️ εδω κάνουμε toggle το pin
  digitalWrite(ledPin, !digitalRead(ledPin));
}

void setup()
{
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW); // ξεκινάμε με κλειστό το λαμπάκι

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

  mqttClient.setCallback(callback); // Δεν εκτελεί τη συνάρτηση callback εκείνη τη στιγμή. Ενημερώνει τη βιβλιοθήκη PubSubClient ποια συνάρτηση πρέπει να εκτελέσει κάθε φορά που παραλαμβάνει ένα MQTT μήνυμα.

  if (mqttClient.connect("ESP32-01")) // Επιχειρεί σύνδεση στον broker. Το ESP32-01 είναι το μοναδικό Client ID της συσκευής. Εδω οριζουμε πρώτη φορά πως θα λέγετε η συσκευή μας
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
  // μέθοδος της βιβλιοθήκης PubSubClient. Ελέγχει αν έχουν φτάσει νέα MQTT μηνύματα. Καλεί την callback() όταν παραλαμβάνει ένα μήνυμα. Διατηρεί ενεργή τη σύνδεση με τον broke
  mqttClient.loop();
}