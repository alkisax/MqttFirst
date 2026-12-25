// Εδώ έχουμε μόνο τη δήλωση (declaration) της συνάρτησης.
#pragma once

#include <WiFiClientSecure.h>

// Περνάμε το αντικείμενο wifiClient by reference, ώστε να χρησιμοποιούμε το ίδιο αντικείμενο που έχουμε δημιουργήσει στο main.cpp, χωρίς να δημιουργούμε αντίγραφο.
bool initTls(WiFiClientSecure &wifiClient);