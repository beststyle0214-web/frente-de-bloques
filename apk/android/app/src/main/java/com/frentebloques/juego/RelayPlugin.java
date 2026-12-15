package com.frentebloques.juego;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.Collections;

/** Puente entre el juego (JavaScript) y la sala dentro del teléfono (Relay.java). */
@CapacitorPlugin(name = "Relay")
public class RelayPlugin extends Plugin {
    private Relay relay;

    @PluginMethod
    public void iniciar(PluginCall call) {
        try {
            if (relay == null) relay = new Relay(8080);
            relay.iniciar();
            JSObject r = new JSObject();
            r.put("ok", true);
            r.put("ips", ips());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("No se pudo crear la sala: " + e.getMessage());
        }
    }

    @PluginMethod
    public void parar(PluginCall call) {
        if (relay != null) relay.parar();
        call.resolve();
    }

    @PluginMethod
    public void direcciones(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ips", ips());
        r.put("activa", relay != null && relay.activo());
        call.resolve(r);
    }

    private JSArray ips() {
        JSArray a = new JSArray();
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress ad : Collections.list(ni.getInetAddresses())) {
                    if (ad instanceof Inet4Address && !ad.isLoopbackAddress()) a.put(ad.getHostAddress());
                }
            }
        } catch (Exception ignored) {}
        return a;
    }

    @Override
    protected void handleOnDestroy() {
        if (relay != null) relay.parar();
    }
}
