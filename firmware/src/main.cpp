#include <Arduino.h>
#include <PubSubClient.h>     //- PubSubClient: Χρησιμοποιεί τον wifiClient για να επικοινωνεί μέσω του πρωτοκόλλου MQTT. Αντίστοιχο διαχωρισμό έχουμε και στο backend μεταξύ node:net και Aedes.
#include "secrets.h"          // .env
#include <WiFiClientSecure.h> //κρυπτογραφημένες συνδέσεις TCP μέσω TLS.
#include "tls.h"              // υποαρχείο μεταφέραμε εκεί μέρος του κωδικα που αφορά
#include "wifi_connection.h"  // Διαχειρίζεται τη σύνδεση του ESP32 στο ασύρματο δίκτυο Wi-Fi. Περιμένει μέχρι να ολοκληρωθεί η σύνδεση και εμφανίζει την IP της συσκευής.
#include "pins.h"             // εχουμε μεταφέρει εκεί τους ορισμους των pins γιατι οι μεταβλητές χρειάζονται σε πολλα αρχεία
#include "mqtt_connection.h"  // Διαχειρίζεται τη σύνδεση του ESP32 στον MQTT broker και τα subscriptions Περιλαμβάνει την callback που επεξεργάζεται τα εισερχόμενα MQTT μηνύματα και ελέγχει τα GPIO.

// WiFiClient wifiClient; // Διαχειρίζεται την TCP σύνδεση.
WiFiClientSecure wifiClient;
PubSubClient mqttClient(wifiClient); // Διαχειρίζεται το πρωτόκολλο MQTT χρησιμοποιώντας την TCP σύνδεση.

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

  // βρίσκετε στο αρχείο wifi_connection
  connectWifi();

  // οταν η initTls ήταν μεσα στο ίδιο αρχείο δεν είχε αναγκη να της περάσουμε τον wifiClient γιατί ήταν global εδω
  if (!initTls(wifiClient))
  {
    return;
  }

  // Συνδεόμαστε στον MQTT broker και πραγματοποιούμε τα subscriptions.
  // Περνάμε το mqttClient by reference στη συνάρτηση του mqtt_connection.cpp.
  connectMqtt(mqttClient);
}

void loop()
{
  // βρίσκετε στο wifi_connection. Ελεγχει αν χαθηκε η συνδεση και αν ναι προσπαθεί με ένα loop να την ξαναβάλει
  reconnectWifi();
  // και επανασύνδεση για mqtt (βρίσκετε στο mqtt_connection)
  reconnectMqtt(mqttClient);

  // μέθοδος της βιβλιοθήκης PubSubClient. Ελέγχει αν έχουν φτάσει νέα MQTT μηνύματα. Καλεί την callback() όταν παραλαμβάνει ένα μήνυμα. Διατηρεί ενεργή τη σύνδεση με τον broke
  mqttClient.loop();
}