#include <Arduino.h>
#include <WiFi.h>
#include <PubSubClient.h> //- PubSubClient: Χρησιμοποιεί τον wifiClient για να επικοινωνεί μέσω του πρωτοκόλλου MQTT. Αντίστοιχο διαχωρισμό έχουμε και στο backend μεταξύ node:net και Aedes.
#include "secrets.h"
#include <WiFiClientSecure.h>
#include <time.h>
#include "root_ca.h"

// Η IP του υπολογιστή που φιλοξενεί τον Aedes - αργότερα θα αντικαταστήσουμε την IP με ένα domain name:
// const char *mqttServer = "10.46.209.241"; // mobile hotspot
// const char *mqttServer = "192.168.2.5"; // home wifi
const char *mqttServer = "iot-basic.portfolio-projects.space"; // hetzner
const int mqttPort = 8883;                                     // Η θύρα του MQTT broker

// WiFiClient wifiClient;               // Διαχειρίζεται την TCP σύνδεση.
WiFiClientSecure wifiClient;
PubSubClient mqttClient(wifiClient); // Διαχειρίζεται το πρωτόκολλο MQTT χρησιμοποιώντας την TCP σύνδεση.

const int builtInLed = 2;
const int pin18 = 18;
const int pin19 = 19;
const int pin23 = 23;
const int pin25 = 25;
const int pin26 = 26;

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

// Αρχικοποιούμε την ασφαλή σύνδεση TLS
bool initTls()
{
  // Συγχρονίζουμε την ώρα του ESP32 μέσω Internet (NTP)
  configTime(0, 0, "pool.ntp.org");
  // Περιμένουμε έως 15 δευτερόλεπτα για τον συγχρονισμό
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo, 15000))
  {
    Serial.println("Time synchronization failed");
    return false;
  }

  // Ορίζουμε την αρχή πιστοποίησης που εμπιστευόμαστε
  wifiClient.setCACert(rootCA);
  return true;
}

void setup()
{
  Serial.begin(115200);
  // Ορίζουμε τα GPIO ως ψηφιακές εξόδους
  pinMode(builtInLed, OUTPUT);
  pinMode(pin18, OUTPUT);
  pinMode(pin19, OUTPUT);
  pinMode(pin23, OUTPUT);
  pinMode(pin25, OUTPUT);
  pinMode(pin26, OUTPUT);

  // Αρχική κατάσταση όλων των εξόδων
  digitalWrite(builtInLed, LOW);
  digitalWrite(pin18, LOW);
  digitalWrite(pin19, LOW);
  digitalWrite(pin23, LOW);
  digitalWrite(pin25, LOW);
  digitalWrite(pin26, LOW);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.print(".");
  }

  // debug συνδεσης
  // while (WiFi.status() != WL_CONNECTED)
  // {
  //   delay(1000);
  //   Serial.print("WiFi status: ");
  //   Serial.println(WiFi.status());
  // }

  Serial.println();
  Serial.println("WiFi connected");
  Serial.println(WiFi.localIP());

  if (!initTls())
  {
    return;
  }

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

void loop()
{
  // μέθοδος της βιβλιοθήκης PubSubClient. Ελέγχει αν έχουν φτάσει νέα MQTT μηνύματα. Καλεί την callback() όταν παραλαμβάνει ένα μήνυμα. Διατηρεί ενεργή τη σύνδεση με τον broke
  mqttClient.loop();
}