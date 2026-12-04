# Voz en off por fragmentos + tiempos palabra por palabra, para el video "Impacto de un descuento".
# Cada fragmento se sintetiza aparte (velocidad y tono propios), se une con silencios exactos
# y se calculan los tiempos de cada palabra sobre la linea de tiempo final.
#
# Sin argumentos usa la voz y la velocidad de config_voz.json (la elegida). Con argumentos, prueba esas voces.
# Uso en tu Mac:
#   pip3 install edge-tts          (y ffmpeg: brew install ffmpeg, si no lo tienes)
#   python3 voz_con_tiempos.py                      -> prueba las voces de la lista VOCES
#   python3 voz_con_tiempos.py es-MX-JorgeNeural    -> solo esa voz
# Resultado: salida/<voz>/voz.wav, voz.mp3 y palabras.json  (inicio y fin de cada palabra en segundos)
import asyncio, json, os, shutil, subprocess, sys, tempfile, wave

# (texto, velocidad, tono, pausa despues en ms). Cifras mas lentas; golpes finales mas graves y con pausa larga.
FRAGMENTOS = [
    ("Le pusiste diez por ciento de descuento a tu producto.",                 "+4%",  "+2Hz", 450),   # gancho
    ("Para ganar lo mismo, tienes que vender treinta y tres por ciento más.",  "-4%",  "+3Hz", 650),
    ("Vendes a cien dólares.",                                                 "+0%",  "+0Hz", 250),   # ejemplo
    ("Te cuesta sesenta.",                                                     "+0%",  "+0Hz", 250),
    ("Te quedan cuarenta.",                                                    "-5%",  "-2Hz", 500),
    ("Con el descuento cobras noventa.",                                       "+2%",  "+0Hz", 300),
    ("Te quedan treinta.",                                                     "-8%",  "-3Hz", 650),
    ("Una cuarta parte de tu ganancia, desaparecida.",                         "-5%",  "-3Hz", 700),   # golpe
    ("Por eso vender diez por ciento más no alcanza.",                         "+4%",  "+2Hz", 450),   # giro
    ("Necesitas vender un tercio más,",                                        "-3%",  "+2Hz", 350),
    ("solo para quedar igual.",                                                "-10%", "-4Hz", 800),
    ("Y si el descuento es del tamaño de tu ganancia, ya no hay ventas que lo arreglen.", "+0%", "-2Hz", 700),
    ("Antes de bajar tu precio, pregúntate:",                                  "+4%",  "+2Hz", 450),   # pregunta
    ("¿cuántas ventas más necesito para que valga la pena?",                   "-2%",  "+4Hz", 700),
    ("Hice una calculadora gratis para saberlo. Está en el enlace.",           "+6%",  "+2Hz", 0),     # cierre
]

VOCES = ["es-MX-JorgeNeural", "es-MX-DaliaNeural", "es-ES-AlvaroNeural", "es-US-AlonsoNeural",
         "en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural", "en-US-AvaMultilingualNeural"]

def acelerar(rate, velocidad):
    """'+4%' con velocidad 1.25 -> '+30%' (la velocidad se multiplica sobre la de cada fragmento)."""
    base = 1 + int(rate.replace('%', '')) / 100
    return f"{round((base * velocidad - 1) * 100):+d}%"

async def sintetizar(texto, voz, rate, pitch):
    """Devuelve (bytes mp3, [(palabra, inicio_s, fin_s)]) de UN fragmento, con tiempos desde el inicio de ese audio."""
    import edge_tts
    audio, palabras = b"", []
    # boundary="WordBoundary" es necesario: por defecto edge-tts solo entrega tiempos por frase.
    com = edge_tts.Communicate(texto, voz, rate=rate, pitch=pitch, boundary="WordBoundary")
    async for ev in com.stream():
        if ev["type"] == "audio":
            audio += ev["data"]
        elif ev["type"] == "WordBoundary":
            ini = ev["offset"] / 10_000_000
            palabras.append((ev["text"], ini, ini + ev["duration"] / 10_000_000))
    return audio, palabras

def a_wav(mp3_bytes, destino, tasa=24000):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(mp3_bytes); ruta = f.name
    try:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", ruta, "-ac", "1", "-ar", str(tasa), destino], check=True)
    finally:
        os.remove(ruta)

def leer_wav(ruta):
    with wave.open(ruta) as w:
        return w.readframes(w.getnframes()), w.getframerate(), w.getnframes() / w.getframerate()

async def armar(voz, carpeta, sintetizar_fn=sintetizar, velocidad=1.0):
    os.makedirs(carpeta, exist_ok=True)
    tmp = tempfile.mkdtemp()
    pcm, todas, t, tasa = b"", [], 0.0, 24000
    for i, (texto, rate, pitch, pausa) in enumerate(FRAGMENTOS):
        for intento in range(4):            # el servicio a veces corta la conexión: se reintenta
            try:
                mp3, palabras = await sintetizar_fn(texto, voz, acelerar(rate, velocidad), pitch)
                if mp3: break
            except Exception:
                if intento == 3: raise
            await asyncio.sleep(2 * (intento + 1))
        ruta = os.path.join(tmp, f"{i}.wav"); a_wav(mp3, ruta, tasa)
        datos, _, dur = leer_wav(ruta)
        for (p, a, b) in palabras:
            todas.append({"word": p, "start": round(t + a, 3), "end": round(t + min(b, dur), 3), "fragmento": i})
        pcm += datos; t += dur
        pausa = pausa / velocidad          # las pausas también se acortan con la velocidad
        silencio = int(tasa * pausa / 1000)
        pcm += b"\x00\x00" * silencio; t += pausa / 1000
    destino = os.path.join(carpeta, "voz.wav")
    with wave.open(destino, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(tasa); w.writeframes(pcm)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", destino, "-b:a", "128k", os.path.join(carpeta, "voz.mp3")], check=True)
    json.dump({"voz": voz, "velocidad": velocidad, "duracion_s": round(t, 2), "palabras": todas}, open(os.path.join(carpeta, "palabras.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    shutil.rmtree(tmp, ignore_errors=True)
    return t, todas

def cargar_config():
    """Lee config_voz.json (junto al script): la voz y la velocidad elegidas. Devuelve {} si no existe."""
    ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), "config_voz.json")
    try:
        return json.load(open(ruta, encoding="utf-8"))
    except (OSError, ValueError):
        return {}

async def main():
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg. En Mac: brew install ffmpeg")
    # VOZ_VELOCIDADES="1,1.25,1.5" genera una carpeta por voz y velocidad (por defecto solo 1).
    cfg = cargar_config()
    por_defecto = str(cfg.get("velocidad", 1))
    velocidades = [float(x) for x in os.environ.get("VOZ_VELOCIDADES", por_defecto).split(",")]
    voces = sys.argv[1:] or ([cfg["voz"]] if cfg.get("voz") else VOCES)
    for voz in voces:
      for vel in velocidades:
        nombre = voz if vel == 1 else f"{voz}_x{vel:g}"
        try:
            dur, pal = await armar(voz, os.path.join("salida", nombre), velocidad=vel)
            if not pal:
                print(f"{nombre}: audio listo ({dur:.1f} s) pero SIN tiempos por palabra; avísame y uso Whisper.")
            else:
                print(f"{nombre}: listo, {dur:.1f} s, {len(pal)} palabras con tiempo")
        except Exception as e:
            print(f"{nombre}: falló -> {str(e)[:100]}")

if __name__ == "__main__":
    asyncio.run(main())
