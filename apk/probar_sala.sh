#!/bin/sh
# Prueba la sala multijugador (la misma que va dentro de la APK) en una computadora con Java.
cd "$(dirname "$0")/java" && mkdir -p /tmp/fb_relay && javac -d /tmp/fb_relay Relay.java && java -cp /tmp/fb_relay com.frentebloques.juego.Relay 9090
