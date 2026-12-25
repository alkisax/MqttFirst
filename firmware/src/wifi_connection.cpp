#include <Arduino.h>
#include <WiFi.h>
#include "secrets.h"
#include "wifi_connection.h"

void connectWifi()
{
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
}

// Ελέγχει αν έχει χαθεί η σύνδεση Wi-Fi.
// Αν έχει χαθεί, επιχειρεί επανασύνδεση ανά 5 δευτερόλεπτα.
void reconnectWifi()
{
  static unsigned long lastAttempt = 0;

  if (WiFi.status() != WL_CONNECTED)
  {
    if (millis() - lastAttempt >= 5000)
    {
      lastAttempt = millis();

      Serial.println("Reconnecting to WiFi...");
      WiFi.reconnect();
    }
  }
}