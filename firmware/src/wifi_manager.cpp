#include <Arduino.h>
#include <WiFiManager.h>
#include "wifi_manager.h"
#include "secrets.h"

// Δοκιμάζει τα αποθηκευμένα credentials.
// Αν αποτύχει, δημιουργεί ένα access point
// με web interface για την εισαγωγή νέων credentials.
bool connectWifiManager()
{
  WiFiManager wifiManager;

  wifiManager.setConnectTimeout(15);

  return wifiManager.autoConnect(setupSsid, setupPassword);
}