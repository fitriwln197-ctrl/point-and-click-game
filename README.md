# Lentera Terakhir di Pasar Malam

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fitriwln197-ctrl/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fitriwln197-ctrl/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Petualangan point-and-click original: Nara, peniaga muda di pasar malam terapung, harus menyalakan tiga lentera sebelum fajar — dengan bantuan Moci, kucing penjaga pasar yang mengingat semua yang sudah pemain lakukan. Semua gambar digambar di Canvas, semua suara disintesis dengan Web Audio API, tanpa file eksternal dan tanpa jaringan.

## Cara main

1. Klik **Moci** si kucing untuk bicara — ia tahu di mana kunci kuningan berada.
2. Ambil **Kunci Kuningan** di perahu, lalu buka **Peti Tua** untuk mendapatkan **Minyak Bulan**.
3. Gunakan Minyak Bulan untuk menyalakan **tiga lentera** sebelum timer fajar habis. Menyalakan lentera berurutan dengan cepat membangun kombo dan skor berlipat.
4. Klik hotspot mana pun untuk berjalan ke sana; **Tab** berpindah hotspot, **Enter** memakai, **1–2** memilih benda di tas, **M** mematikan/menyalakan suara, **R** main lagi setelah game over.

## Jalankan lokal

Sajikan folder `game/` dengan server statis apa pun, lalu buka `index.html`:

```bash
npx serve game
# atau
python3 -m http.server --directory game 8080
```

Lalu buka http://localhost:8080 di desktop Chrome. Game berjalan penuh offline — tidak ada request jaringan.

Untuk screenshot deterministik, pakai query `?shot=start|play|dialogue|end` (mis. `index.html?shot=play`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
