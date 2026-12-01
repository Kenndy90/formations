"""Enregistre la voix off de chaque scène des vidéos de chapitre (Piper, voix fr-siwis-medium).
Entrée : textes.json (extrait de videos.js). Sortie : <out>/<video>/<n>.mp3 et <out>/voix.js (durées)."""
import json, re, subprocess, sys, wave, os
from piper import PiperVoice, SynthesisConfig

src, out, model = sys.argv[1], sys.argv[2], sys.argv[3]
textes = json.load(open(src))
voice = PiperVoice.load(model)
cfg = SynthesisConfig(length_scale=1.05)

# prononciation : uniquement pour la voix, le sous-titre garde l'écriture normale
PRON = [
    (r"\bSYN-ACK\b", "sine ack"), (r"\bSYN\b", "sine"), (r"\bACK\b", "ack"), (r"\bAck\b", "ack"),
    (r"\bHTTPS\b", "H T T P S"), (r"\bHTTP\b", "H T T P"), (r"\bDHCP\b", "D H C P"), (r"\bDNS\b", "D N S"),
    (r"\bTCP\b", "T C P"), (r"\bUDP\b", "U D P"), (r"\bIPv6\b", "I P v 6"), (r"\bIP\b", "I P"),
    (r"\bMAC\b", "mac"), (r"\bARP\b", "arpe"), (r"\bNAT\b", "natte"), (r"\bVLAN\b", "vé lane"), (r"\bDMZ\b", "D M Z"),
    (r"\bVPN\b", "V P N"), (r"\bWPA3\b", "W P A 3"), (r"\bSSH\b", "S S H"), (r"\bSMTP\b", "S M T P"),
    (r"\bIMAP\b", "I mappe"), (r"\bSMB\b", "S M B"), (r"\bPC\b", "P C"), (r"\bOK\b", "oké"),
    (r"\bWi-Fi\b", "wifi"), (r"\bipconfig\b", "I P config"), (r"\bnslookup\b", "N S loukeupe"),
    (r"\btracert\b", "trace route"), (r"\bping\b", "pinng"), (r"\bWireshark\b", "ouaillère charque"),
    (r"\bPacket Tracer\b", "pakette tréceur"), (r"\bWhatsApp\b", "ouatsape"), (r"\bSpanning Tree\b", "spanigne tri"),
    (r"\bswitchs\b", "souitches"), (r"\bswitch\b", "souitche"), (r"\bhub\b", "heube"),
    (r"\bDiscover\b", "discoveur"), (r"\bOffer\b", "offeur"), (r"\bRequest\b", "riquouest"),
    (r"\bticket\b", "tiquet"), (r"\bGoogle\b", "gougueul"), (r"\bgoogle\b", "gougueul"),
    (r"«\s*|\s*»", " "),
]
def pron(t):
    t = t.replace("*", "")
    for a, b in PRON:
        t = re.sub(a, b, t)
    return re.sub(r"\s+", " ", t).strip()

durees = {}
for name, scenes in textes.items():
    d = os.path.join(out, name); os.makedirs(d, exist_ok=True)
    durees[name] = []
    for i, txt in enumerate(scenes, 1):
        wav = os.path.join(d, f"{i}.wav")
        with wave.open(wav, "wb") as w:
            voice.synthesize_wav(pron(txt), w, syn_config=cfg)
        mp3 = os.path.join(d, f"{i}.mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "apad=pad_dur=0.25",
                        "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "48k", mp3], check=True)
        os.remove(wav)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).decode())
        durees[name].append(round(dur, 2))
    print(name, len(scenes), round(sum(durees[name])), "s", flush=True)
with open(os.path.join(out, "voix.js"), "w") as f:
    f.write("/* Durées (en secondes) des voix off enregistrées, scène par scène. Fichier généré. */\n")
    f.write("window.VOIX = " + json.dumps(durees) + ";\n")
