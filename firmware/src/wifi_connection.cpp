#include <Arduino.h>
#include <WiFi.h>
#include "secrets.h"
#include "wifi_connection.h"
#include "wifi_manager.h" // αυτή η βιβλιοθήκη (που είναι στο αρχείο μου) μου επιτρέπει να σερβίρω μια σελίδα που θα διαβάζει τα wifi credentials. Μετα θα αλάζει λειτουργεία το esp και απο server θα γίνει receiver όπου θα πάει να συνδεθεί στο σχετικο wifi. Επίσης του βάζουμε για 15" να προσπαθεί να συνδεθεί με τα hardcoded credentials

void connectWifi()
{
  // Δεν αντικαθιστούμε τα αποθηκευμένα credentials στη flash.
  WiFi.persistent(false);

  WiFi.begin(ssid, password);

  unsigned long startTime = millis();

  while (WiFi.status() != WL_CONNECTED && millis() - startTime < 15000)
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

  // Αν αποτύχει η αρχική σύνδεση, χρησιμοποιούμε το WiFiManager.
  if (WiFi.status() != WL_CONNECTED)
  {
    Serial.println("Default WiFi connection failed");

    // Απενεργοποιούμε το WiFi ώστε να αρχικοποιηθεί ξανά χωρίς τα προσωρινά credentials. Επιτρέποντας την επαν-αρχικοποίηση του όταν αναλάβει το WiFiManager. Δεν διαγράφει τα αποθηκευμένα credentials από τη flash.
    WiFi.disconnect();
    WiFi.mode(WIFI_OFF);
    delay(500);

    if (!connectWifiManager())
    {
      Serial.println("WiFiManager connection failed");
      ESP.restart();
    }
  }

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