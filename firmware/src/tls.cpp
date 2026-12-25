#include <Arduino.h>
#include <time.h> // τα πιστοποιητικά TLS έχουν ημερομηνία έναρξης και λήξης. Το ESP32 πρέπει να γνωρίζει την πραγματική ημερομηνία για να ελέγξει αν το πιστοποιητικό του server
#include "tls.h"
#include "root_ca.h" // Δημόσιο πιστοποιητικό

/*
Το TLS (Transport Layer Security) είναι ένα πρωτόκολλο που εξασφαλίζει την ασφαλή επικοινωνία μεταξύ δύο συσκευών μέσω δικτύου. Προσφέρει τρία βασικά πράγματα:
Κρυπτογράφηση: Τρίτοι δεν μπορούν να διαβάσουν τα δεδομένα που ανταλλάσσονται.
Πιστοποίηση ταυτότητας: Ο client επιβεβαιώνει μέσω πιστοποιητικού ότι επικοινωνεί με τον πραγματικό server.
Το TLS είναι ανεξάρτητο από το πρωτόκολλο εφαρμογής:
HTTP χωρίς TLS με TLS HTTPS
MQTT (1883)	 με TLS (8883)
*/

// Αρχικοποιούμε την ασφαλή σύνδεση TLS
bool initTls(WiFiClientSecure &wifiClient)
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