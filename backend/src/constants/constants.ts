// backend\src\constants\constants.ts

export const consts = {
  PORT: 3022,
  MQTT_PORT: 1883,
  MQTT_TLS_PORT: 8883,
  HOST: "127.0.0.1",
  MQTT_HOST: "0.0.0.0",
  AUTH_ALGORITHM: "HS256" as const,
  AUTH_EXPIRES_IN: "2h" as const,
};
