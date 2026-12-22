# Kör Deniz

Otuz yıldır sönük duran bir feneri yakıyorsun ve karanlıkta kaybolan gemileri ışığınla iskeleye getiriyorsun. Yedi gecelik, tarayıcıda çalışan bir fener bekçisi oyunu.

## Oynamak için

`kor-deniz.html` dosyasını indirip çift tıkla. Kurulum gerekmez. WebGL2 destekleyen güncel bir tarayıcı yeterli. İnternet yoksa yalnızca yazı tipleri değişir.

## Kontroller

| Tuş | Ne yapar |
|---|---|
| Fare, `A` / `D` ya da ok tuşları | Işığı döndürür |
| Sol fare düğmesi, `W` ya da `Shift` (basılı) | Işığı daraltıp uzağa gönderir, yağ harcar |
| `Boşluk` (basılı) | Işığı kapatır |
| `Esc` ya da `P` | Duraklatır |
| `M` | Sesi açar, kapatır |

Dokunmatik ekranda da oynanır. Telefonda yan tutmak daha rahat.

## Kod

Hazır kütüphane yok: çizim ham WebGL2, sesler ve müzik WebAudio ile oyun çalışırken üretiliyor.

| Dosya | İçinde ne var |
|---|---|
| `src/1-shaders.js` | Gölgelendiriciler (GLSL) |
| `src/2-engine.js` | Matematik, modeller, çizim motoru |
| `src/3-game.js` | Oyun kuralları, geceler, geliştirmeler |
| `src/4-audio.js` | Sesler ve müzik |
| `src/5-main.js` | Ekranlar, hikâye metinleri, girdi, ana döngü |
| `src/index.html`, `src/style.css` | Sayfa şablonu ve biçem |

`kor-deniz.html` bu dosyalardan üretilir, elle düzenleme. `src` içinde bir şey değiştirince Node.js ile yeniden üret:

```
node build.mjs
```
