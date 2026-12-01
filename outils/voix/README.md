# Voix off des vidéos de chapitre

Les vidéos lisent des fichiers audio enregistrés à l'avance (`formations/<id>/audio/<vidéo>/<scène>.mp3`),
plus fiables que la synthèse vocale du navigateur. Après avoir changé un texte `dit` dans `videos.js`, régénère :

```bash
pip install piper-tts
curl -L -o siwis.tgz https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-fr-siwis-medium.tar.gz && tar xzf siwis.tgz
node outils/voix/extract.js "$PWD/formations/reseaux/videos.js" > textes.json
python3 outils/voix/gen_voix.py textes.json formations/reseaux/audio fr-siwis-medium.onnx
```

`gen_voix.py` écrit aussi `audio/voix.js` (durée de chaque scène, pour le compte à rebours) et contient
la liste des prononciations (sigles comme DHCP, mots anglais comme switch).
