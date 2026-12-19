package com.frentebloques.juego;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/**
 * Sala de juego dentro del teléfono (reemplaza a servidor.js / Termux).
 * Solo usa Java básico (sin librerías). Hace lo mismo que servidor.js:
 *   GET  /eventos  -> flujo SSE; manda {"t":"hola","id":N} y {"t":"dirige","id":menor}
 *   POST /enviar   -> reenvía el mensaje a todos menos al que lo mandó (campo "id")
 * Incluye cabeceras CORS porque la app de cada jugador se abre en http://localhost.
 */
public class Relay {
    private static final class Cliente {
        final int id; final BlockingQueue<String> cola = new LinkedBlockingQueue<>(600);
        volatile boolean vivo = true;
        Cliente(int id) { this.id = id; }
    }

    private final int puerto;
    private ServerSocket ss;
    private final Map<Integer, Cliente> clientes = new ConcurrentHashMap<>();
    private int siguiente = 1;
    private final ExecutorService pool = Executors.newCachedThreadPool(r -> { Thread t = new Thread(r, "relay"); t.setDaemon(true); return t; });

    public Relay(int puerto) { this.puerto = puerto; }

    public synchronized void iniciar() throws IOException {
        if (ss != null && !ss.isClosed()) return;
        ss = new ServerSocket();
        ss.setReuseAddress(true);
        ss.bind(new InetSocketAddress(puerto));
        final ServerSocket mio = ss;
        Thread t = new Thread(() -> {
            while (!mio.isClosed()) {
                try { final Socket s = mio.accept(); pool.execute(() -> atender(s)); }
                catch (IOException e) { break; }
            }
        }, "relay-accept");
        t.setDaemon(true); t.start();
        anunciar();
    }

    // ---------- descubrimiento automático de salas (UDP en el wifi) ----------
    public static final int PUERTO_BUSCA = 8081;
    private volatile String nombreSala = "Sala";
    public void nombre(String n) { nombreSala = (n == null || n.trim().isEmpty()) ? "Sala" : n.replace("|", " ").trim(); }

    /** Mientras la sala esté activa, avisa cada 2 s a todo el wifi: "aquí hay una sala". */
    private void anunciar() {
        final ServerSocket mio = ss;
        Thread a = new Thread(() -> {
            try (DatagramSocket u = new DatagramSocket()) {
                u.setBroadcast(true);
                while (ss == mio && mio != null && !mio.isClosed()) {
                    byte[] b = ("FB1|" + puerto + "|" + nombreSala + "|" + clientes.size()).getBytes(StandardCharsets.UTF_8);
                    Set<InetAddress> dest = new LinkedHashSet<>();
                    try { dest.add(InetAddress.getByName("255.255.255.255")); } catch (Exception ignored) {}
                    try {
                        for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                            if (!ni.isUp() || ni.isLoopback()) continue;
                            for (InterfaceAddress ia : ni.getInterfaceAddresses()) if (ia.getBroadcast() != null) dest.add(ia.getBroadcast());
                        }
                    } catch (Exception ignored) {}
                    for (InetAddress d : dest) { try { u.send(new DatagramPacket(b, b.length, d, PUERTO_BUSCA)); } catch (Exception ignored) {} }
                    try { Thread.sleep(2000); } catch (InterruptedException e) { break; }
                }
            } catch (Exception ignored) {}
        }, "relay-anuncia");
        a.setDaemon(true); a.start();
    }

    /** Escucha los anuncios de otras salas. lista() devuelve las vistas en los últimos 7 s. */
    public static final class Buscador {
        private final Map<String, String[]> vistas = new ConcurrentHashMap<>();
        private final Map<String, Long> tiempo = new ConcurrentHashMap<>();
        private DatagramSocket sock; private volatile boolean on;
        public synchronized void iniciar() throws IOException {
            if (on) return;
            sock = new DatagramSocket(null); sock.setReuseAddress(true); sock.setBroadcast(true);
            sock.bind(new InetSocketAddress(PUERTO_BUSCA)); on = true;
            final DatagramSocket mio = sock;
            Thread t = new Thread(() -> {
                byte[] buf = new byte[300];
                while (on) {
                    try {
                        DatagramPacket p = new DatagramPacket(buf, buf.length); mio.receive(p);
                        String m = new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8);
                        String[] c = m.split("\\|", 4);
                        if (c.length == 4 && c[0].equals("FB1")) { String ip = p.getAddress().getHostAddress(); vistas.put(ip, c); tiempo.put(ip, System.currentTimeMillis()); }
                    } catch (IOException e) { break; }
                }
            }, "relay-busca");
            t.setDaemon(true); t.start();
        }
        public synchronized void parar() { on = false; if (sock != null) sock.close(); sock = null; vistas.clear(); tiempo.clear(); }
        /** Lista en JSON: [{"ip":"..","puerto":8080,"nombre":"..","jug":N}] */
        public String lista() {
            StringBuilder sb = new StringBuilder("["); long ya = System.currentTimeMillis();
            for (Map.Entry<String, String[]> e : vistas.entrySet()) {
                if (ya - tiempo.get(e.getKey()) > 7000) continue;
                String[] c = e.getValue();
                if (sb.length() > 1) sb.append(",");
                sb.append("{\"ip\":\"").append(e.getKey()).append("\",\"puerto\":").append(c[1].replaceAll("[^0-9]", "")).append(",\"nombre\":\"").append(c[2].replace("\"", "").replace("\\", "")).append("\",\"jug\":").append(c[3].replaceAll("[^0-9]", "")).append("}");
            }
            return sb.append("]").toString();
        }
    }

    public synchronized void parar() {
        try { if (ss != null) ss.close(); } catch (IOException ignored) {}
        ss = null;
        for (Cliente c : clientes.values()) c.vivo = false;
        clientes.clear();
    }

    public boolean activo() { return ss != null && !ss.isClosed(); }
    public int jugadores() { return clientes.size(); }

    private void enviarATodos(String json, int salvo) {
        String linea = "data: " + json + "\n\n";
        for (Cliente c : clientes.values()) if (c.id != salvo) { if (!c.cola.offer(linea)) c.vivo = false; }
    }
    private void dirigir() {
        if (clientes.isEmpty()) return;
        int min = Integer.MAX_VALUE;
        for (int k : clientes.keySet()) min = Math.min(min, k);
        enviarATodos("{\"t\":\"dirige\",\"id\":" + min + "}", -1);
    }

    private static final String CORS = "Access-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: *\r\nAccess-Control-Max-Age: 600\r\n";

    private void atender(Socket s) {
        try {
            s.setTcpNoDelay(true);
            InputStream in = new BufferedInputStream(s.getInputStream());
            OutputStream out = s.getOutputStream();
            String primera = leerLinea(in);
            if (primera == null || primera.isEmpty()) { s.close(); return; }
            String[] p = primera.split(" ");
            String metodo = p[0], ruta = p.length > 1 ? p[1] : "/";
            int q = ruta.indexOf('?'); if (q >= 0) ruta = ruta.substring(0, q);
            int largo = 0; String l;
            while ((l = leerLinea(in)) != null && !l.isEmpty()) {
                if (l.toLowerCase(Locale.ROOT).startsWith("content-length:")) { try { largo = Integer.parseInt(l.substring(15).trim()); } catch (Exception ignored) {} }
            }
            if (metodo.equals("OPTIONS")) { out.write(("HTTP/1.1 204 No Content\r\n" + CORS + "Content-Length: 0\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII)); out.flush(); s.close(); return; }
            if (metodo.equals("GET") && ruta.equals("/eventos")) { flujo(s, in, out); return; }
            if (metodo.equals("POST") && ruta.equals("/enviar")) {
                if (largo > 40000) { responder(out, "413 Payload Too Large", "no"); s.close(); return; }
                byte[] b = new byte[largo]; int n = 0;
                while (n < largo) { int r = in.read(b, n, largo - n); if (r < 0) break; n += r; }
                String json = new String(b, 0, n, StandardCharsets.UTF_8);
                int de = idSuperior(json);
                if (de != Integer.MIN_VALUE) enviarATodos(json.replace("\n", " ").replace("\r", " "), de);
                responder(out, "200 OK", "ok"); s.close(); return;
            }
            if (metodo.equals("GET") && (ruta.equals("/") || ruta.equals("/hola"))) { responder(out, "200 OK", "Frente de Bloques: sala activa"); s.close(); return; }
            responder(out, "404 Not Found", "no"); s.close();
        } catch (Exception e) { try { s.close(); } catch (IOException ignored) {} }
    }

    private void responder(OutputStream out, String estado, String cuerpo) throws IOException {
        byte[] b = cuerpo.getBytes(StandardCharsets.UTF_8);
        out.write(("HTTP/1.1 " + estado + "\r\n" + CORS + "Content-Type: text/plain; charset=utf-8\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        out.write(b); out.flush();
    }

    private void flujo(Socket s, InputStream in, OutputStream out) throws IOException {
        final Cliente c; synchronized (this) { c = new Cliente(siguiente++); }
        out.write(("HTTP/1.1 200 OK\r\n" + CORS + "Content-Type: text/event-stream\r\nCache-Control: no-cache\r\nConnection: keep-alive\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        out.write(("data: {\"t\":\"hola\",\"id\":" + c.id + "}\n\n").getBytes(StandardCharsets.UTF_8));
        out.flush();
        clientes.put(c.id, c);
        dirigir();
        // vigila si el teléfono cerró la conexión para avisar enseguida que salió
        pool.execute(() -> { try { while (in.read() >= 0) { } } catch (Exception ignored) {} c.vivo = false; c.cola.offer(""); });
        try {
            while (c.vivo && !s.isClosed()) {
                String m = c.cola.poll(8, TimeUnit.SECONDS);
                // si no hay nada, un latido para detectar que el teléfono se fue y mantener la conexión
                out.write((m != null ? m : ": latido\n\n").getBytes(StandardCharsets.UTF_8));
                out.flush();
            }
        } catch (Exception ignored) {
        } finally {
            clientes.remove(c.id);
            try { s.close(); } catch (IOException ignored) {}
            enviarATodos("{\"t\":\"salio\",\"id\":" + c.id + "}", -1);
            dirigir();
        }
    }

    /** Lee el campo "id" de nivel superior del JSON (sin librerías). MIN_VALUE si no hay. */
    static int idSuperior(String j) {
        int prof = 0; boolean cad = false;
        for (int i = 0; i < j.length(); i++) {
            char ch = j.charAt(i);
            if (cad) { if (ch == '\\') i++; else if (ch == '"') cad = false; continue; }
            if (ch == '"') {
                if (prof == 1) {
                    int f = i + 1; while (f < j.length() && j.charAt(f) != '"') { if (j.charAt(f) == '\\') f++; f++; }
                    String clave = j.substring(i + 1, Math.min(f, j.length()));
                    int k = f + 1; while (k < j.length() && Character.isWhitespace(j.charAt(k))) k++;
                    if (clave.equals("id") && k < j.length() && j.charAt(k) == ':') {
                        k++; while (k < j.length() && Character.isWhitespace(j.charAt(k))) k++;
                        int e = k; while (e < j.length() && (Character.isDigit(j.charAt(e)) || j.charAt(e) == '-')) e++;
                        try { return Integer.parseInt(j.substring(k, e)); } catch (Exception x) { return Integer.MIN_VALUE; }
                    }
                    i = f; continue;
                }
                cad = true; continue;
            }
            if (ch == '{' || ch == '[') prof++; else if (ch == '}' || ch == ']') prof--;
        }
        return Integer.MIN_VALUE;
    }

    private static String leerLinea(InputStream in) throws IOException {
        StringBuilder sb = new StringBuilder(); int c;
        while ((c = in.read()) >= 0) { if (c == '\n') break; if (c != '\r') sb.append((char) c); }
        if (c < 0 && sb.length() == 0) return null;
        return sb.toString();
    }

    /** Para probar en una computadora:  java Relay [puerto] */
    public static void main(String[] a) throws Exception {
        Relay r = new Relay(a.length > 0 ? Integer.parseInt(a[0]) : 8080); r.iniciar();
        System.out.println("Relay activo"); Thread.currentThread().join();
    }
}
