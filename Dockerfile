FROM node:24-bookworm-slim AS ui
WORKDIR /game
COPY package*.json ./
RUN npm ci
COPY *.jsx *.js *.mjs style.css index.html missions.json ./
RUN npm run build

FROM python:3.14-slim-bookworm AS voice
WORKDIR /game
RUN apt-get update && apt-get install -y --no-install-recommends espeak-ng && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir numpy==2.5.5 imageio-ffmpeg==0.6.0
COPY missions.json audio_tools.py hosted_audio.py degrade.py ./
RUN python hosted_audio.py && python degrade.py && python audio_tools.py backup

FROM python:3.14-slim-bookworm
WORKDIR /game
RUN apt-get update && apt-get install -y --no-install-recommends libgomp1 libstdc++6
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY --from=ui /game/dist dist/
COPY --from=voice /game/public/audio dist/audio/
COPY app.py benchmark.py aasist.onnx AASIST-LICENSE ./
ENV GAME_DEVICE=CPU GAME_ENV="Hosted server" HOME=/tmp
USER 10001
EXPOSE 10000
CMD ["sh","-c","exec waitress-serve --listen=0.0.0.0:${PORT:-10000} app:app"]
