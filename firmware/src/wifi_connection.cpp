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