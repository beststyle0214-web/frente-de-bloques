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
    private final Relay.Buscador buscador = new Relay.Buscador();
    private android.net.wifi.WifiManager.MulticastLock bloqueo;

    @PluginMethod
    public void iniciar(PluginCall call) {
        try {
            if (relay == null) relay = new Relay(8080);
            relay.nombre(call.getString("nombre", "Sala"));
            relay.iniciar();
            JSObject r = new JSObject();
            r.put("ok", true);
            r.put("ips", ips());
            call.resolve(r);
        } catch (Exception e) {
            call.reject("No se pudo crear la sala: " + e.getMessage());
        }
    }

    /** Empieza a escuchar salas cercanas y devuelve las que se ven ahora. */
    @PluginMethod
    public void buscar(PluginCall call) {
        try {
            if (bloqueo == null) {
                android.net.wifi.WifiManager w = (android.net.wifi.WifiManager) getContext().getApplicationContext().getSystemService(android.content.Context.WIFI_SERVICE);
                if (w != null) { bloqueo = w.createMulticastLock("fb"); bloqueo.setReferenceCounted(false); }
            }
            if (bloqueo != null && !bloqueo.isHeld()) bloqueo.acquire();
            buscador.iniciar();
            JSObject r = new JSObject();
            r.put("salas", new JSArray(buscador.lista()));
            call.resolve(r);
        } catch (Exception e) {
            call.reject("No se pudo buscar salas: " + e.getMessage());
        }
    }

    @PluginMethod
    public void dejarDeBuscar(PluginCall call) {
        buscador.parar();
        try { if (bloqueo != null && bloqueo.isHeld()) bloqueo.release(); } catch (Exception ignored) {}
        call.resolve();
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
