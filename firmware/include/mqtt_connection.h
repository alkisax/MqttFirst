#pragma once

#include <PubSubClient.h>

void connectMqtt(PubSubClient &mqttClient);
void reconnectMqtt(PubSubClient &mqttClient);