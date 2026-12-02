; =====================================================================
; DENAH 20 x 100 = 2000m2 - V12 STRUKTUR + MEP - AutoLISP
; Pabrik Batik 3 in 1 - Toko/Kafe + Kantor + Hunian + Pabrik
; Satuan: 1 unit = 1 meter - Template: acadiso.dwt - UNITS = Meter
; Cara pakai: APLOAD -> pilih file ini -> Command: DENAH20X100
;   DENAH20X100   = Gambar denah 25 ruangan saja
;   STRUKTUR20X100 = Gambar kolom + footplate + sloof + grid As saja
;   MEP20X100      = Gambar 4 jalur MEP saja (DC / PLN / UAP / IPAL)
;   ALL20X100      = Gambar semua: Denah + Struktur + MEP
;   CLEAR20X100   = Hapus semua yang digambar skrip ini (layer 20X100*)
; Layer: AR-RUANG, AR-INDUK, STR-KOLOM, STR-AS, MEP-LISTRIK-DC,
;        MEP-LISTRIK-PLN, MEP-PIPA-UAP, MEP-IPAL-8IN, AR-TEKS, AR-DIM
; Catatan: Zona Induk (Koridor & Produksi Batik) garis putus-putus,
;          anaknya garis penuh. WC -> Septic terpisah, jangan ke IPAL kimia.
; SNI 2847:2019 + SNI 1726:2019 - Estimasi awal, final wajib insinyur sipil.
; =====================================================================

(defun c:MAKE-LAYER (name color ltype / )
  (command "_.LAYER" "_M" name "_C" color name "_LT" ltype name "")
  (princ)
)

(defun 20X100:MAKE-LAYERS ( / )
  (command "_.LINETYPE" "_L" "DASHED" "acadiso.lin" "")
  (command "_.LINETYPE" "_L" "CENTER" "acadiso.lin" "")
  ;; AR
  (c:MAKE-LAYER "AR-RUANG" 7 "Continuous")
  (c:MAKE-LAYER "AR-INDUK" 30 "DASHED")
  (c:MAKE-LAYER "AR-TEKS" 7 "Continuous")
  (c:MAKE-LAYER "AR-DIM" 3 "Continuous")
  ;; STR
  (c:MAKE-LAYER "STR-KOLOM" 7 "Continuous")
  (c:MAKE-LAYER "STR-FOOTPLATE" 30 "DASHED")
  (c:MAKE-LAYER "STR-AS" 30 "CENTER")
  (c:MAKE-LAYER "STR-SLOOF" 7 "Continuous")
  ;; MEP - DC kuning, PLN merah, UAP magenta, IPAL hijau tua
  (c:MAKE-LAYER "MEP-LISTRIK-DC" 2 "DASHED")
  (c:MAKE-LAYER "MEP-LISTRIK-PLN" 1 "Continuous")
  (c:MAKE-LAYER "MEP-PIPA-UAP" 6 "Continuous")
  (c:MAKE-LAYER "MEP-IPAL-8IN" 3 "Continuous")
  (c:MAKE-LAYER "MEP-WC-SEPTIC" 8 "DASHED")
  (princ)
)

(defun 20X100:RECT (x1 y1 x2 y2 / p1 p2)
  (setq p1 (list x1 y1 0.0) p2 (list x2 y2 0.0))
  (command "_.RECTANG" p1 p2)
  (princ)
)

(defun 20X100:TEXT (x y h str / p)
  (setq p (list x y 0.0))
  (command "_.TEXT" "_M" p "_H" h "_A" 0 str)
  (princ)
)

(defun 20X100:TEXT-C (x y h str / p)
  (setq p (list x y 0.0))
  (command "_.TEXT" "_M" p "_J" "_MC" "_H" h "_A" 0 str)
  (princ)
)

(defun 20X100:PLINE (pts / first)
  ;; pts = list of (x y)
  (setq first (car pts))
  (command "_.PLINE" (list (car first) (cadr first) 0.0))
  (foreach pt (cdr pts)
    (command (list (car pt) (cadr pt) 0.0))
  )
  (command "")
  (princ)
)

;; ---- DATA 25 RUANGAN: (Nama X1 X2 Y1 Y2 IsInduk) ----
(setq 20X100:ROOMS (list
  (list "Halaman Depan" 0 20 0 10 0)
  (list "Parkir Motor" 0 6 10 22 0)
  (list "Koridor Storage Pelangian" 6 20 10 52 1)
  (list "Ruang Kantor" 10 14 10 16 0)
  (list "Ruang Kamar" 10 14 16 22 0)
  (list "Gudang Serba Guna" 10 14 22 26 0)
  (list "Garasi & Loading" 14 20 10 16 0)
  (list "Gudang Utama" 14 20 16 26 0)
  (list "Ruang Bebas Generator +2m" 0 6 22 26 0)
  (list "Ruang Proses Canting" 0 6 26 52 0)
  (list "Produksi Batik" 6 20 52 67 1)
  (list "Medium Utilitas" 8 11 52 53 0)
  (list "Pewarnaan & Cuci" 6 20 52 64 0)
  (list "Medium Furnace" 6 10 57 61 0)
  (list "Ruang Umum" 0 20 64 68 0)
  (list "Jemur Terbuka" 0 14 68 100 0)
  (list "Jemur Tertutup" 14 20 68 100 0)
  (list "Lab QC" 14 20 34 40 0)
  (list "Sarian Bersih" 0 12 48 52 0)
  (list "Lab Pewarnaan" 16 20 46 52 0)
  (list "Dag Tower Kettel" 4 8 52 57 0)
  (list "Pewarnaan Waterglass" 0 6 52 64 0)
  (list "WC Umum 1 & 2" 17 20 64 68 0)
  (list "Empu Canting" 0 6 64 74 0)
  (list "Pewarnaan Kimia" 16 20 52 64 0)
))

(defun 20X100:DRAW-DENAH ( / r nama x1 x2 y1 y2 induk cx cy)
  (20X100:MAKE-LAYERS)
  (command "_.LAYER" "_S" "AR-RUANG" "")
  (foreach r 20X100:ROOMS
    (setq nama (nth 0 r) x1 (nth 1 r) x2 (nth 2 r) y1 (nth 3 r) y2 (nth 4 r) induk (nth 5 r))
    (if (= induk 1)
      (command "_.LAYER" "_S" "AR-INDUK" "")
      (command "_.LAYER" "_S" "AR-RUANG" "")
    )
    (20X100:RECT x1 y1 x2 y2)
    ;; Label di tengah
    (command "_.LAYER" "_S" "AR-TEKS" "")
    (setq cx (/ (+ x1 x2) 2.0) cy (/ (+ y1 y2) 2.0))
    ;; Kalau induk, teks agak ke atas biar tidak nutup anak
    (if (= induk 1)
      (20X100:TEXT-C cx (+ cy 0.6) 0.35 (strcat nama " - INDUK"))
      (progn
        (20X100:TEXT-C cx cy 0.30 nama)
        (20X100:TEXT-C cx (- cy 0.45) 0.22 (strcat "X " (rtos x1 2 0) "-" (rtos x2 2 0) " / Y " (rtos y1 2 0) "-" (rtos y2 2 0)))
      )
    )
  )
  ;; Judul + As luar
  (command "_.LAYER" "_S" "AR-TEKS" "")
  (20X100:TEXT-C 10 -1.2 0.5 "DENAH 20 x 100 = 2000m2 - V12 STRUKTUR + MEP - 25 RUANGAN")
  (20X100:TEXT-C 10 -1.8 0.30 "X = Lebar 0-20 (meter) - Y = Panjang 0-100 (meter) - 1 unit = 1 meter - Skala cetak 1:100")
  (20X100:TEXT-C 10 101.5 0.30 "Depan Y=0 - Gerbang 6+8+6 - Belakang Y=100 - IPAL di Y92-100")
  (princ)
)

(defun 20X100:DRAW-STRUKTUR ( / gx gy isKel isPenting)
  (20X100:MAKE-LAYERS)
  ;; Grid As - X tiap 4m, Y tiap 4m
  (command "_.LAYER" "_S" "STR-AS" "")
  (setq gx 0)
  (while (<= gx 20)
    (command "_.LINE" (list gx 0 0.0) (list gx 100 0.0) "")
    (20X100:TEXT gx -0.6 0.30 (strcat "X" (rtos gx 2 0)))
    (setq gx (+ gx 4))
  )
  (setq gy 0)
  (while (<= gy 100)
    (command "_.LINE" (list 0 gy 0.0) (list 20 gy 0.0) "")
    (20X100:TEXT -0.8 gy 0.30 (strcat "Y" (rtos gy 2 0)))
    (setq gy (+ gy 4))
  )
  ;; Sloof keliling
  (command "_.LAYER" "_S" "STR-SLOOF" "")
  (20X100:RECT 0 0 20 100)
  ;; Kolom + Footplate
  (setq gx 0)
  (while (<= gx 20)
    (setq gy 0)
    (while (<= gy 100)
      (setq isKel (or (= gx 0) (= gx 20) (= gy 0) (= gy 100)))
      (setq isPenting (or
        (and (= gx 10) (= gy 10)) (and (= gx 14) (= gy 10))
        (and (= gx 10) (= gy 16)) (and (= gx 14) (= gy 16))
        (and (= gx 10) (= gy 22)) (and (= gx 14) (= gy 22))
        (and (= gx 14) (= gy 26)) (and (= gx 6) (= gy 52))
        (and (= gx 20) (= gy 52)) (and (= gx 6) (= gy 64))
        (and (= gx 20) (= gy 64))
      ))
      (if (or isKel isPenting)
        (progn
          ;; Footplate 100x100 - 1m x 1m - garis putus-putus
          (command "_.LAYER" "_S" "STR-FOOTPLATE" "")
          (20X100:RECT (- gx 0.5) (- gy 0.5) (+ gx 0.5) (+ gy 0.5))
          ;; Kolom 30x30 - 0.30m x 0.30m - solid
          (command "_.LAYER" "_S" "STR-KOLOM" "")
          (20X100:RECT (- gx 0.15) (- gy 0.15) (+ gx 0.15) (+ gy 0.15))
          ;; HATCH kolom biar keliatan
          (command "_.HATCH" "_P" "_SOLID" (list gx gy 0.0) "")
        )
      )
      (setq gy (+ gy 4))
    )
    (setq gx (+ gx 4))
  )
  ;; Keterangan
  (command "_.LAYER" "_S" "AR-TEKS" "")
  (20X100:TEXT-C 10 -1.2 0.45 "STRUKTUR 2D - GRID KOLOM 4M - KOLOM 30x30 - FOOTPLATE 100x100 - SLOOF 20x30 - BALOK 20x40")
  (20X100:TEXT-C 10 -1.8 0.30 "Hitam = Kolom 30x30 - Putus-putus = Footplate 100x100 - Garis tipis = As - SNI 2847:2019 + SNI 1726:2019")
  (20X100:TEXT-C 10 101.5 0.30 "Kolom K-300 30x30 (8D16) di Generator + Dag Tower - Lainnya K-250 25x25 / 25x30 (8D13)")
  (princ)
)

(defun 20X100:DRAW-MEP ( / )
  (20X100:MAKE-LAYERS)
  ;; DC 24V - Kuning - Koridor X=6
  (command "_.LAYER" "_S" "MEP-LISTRIK-DC" "")
  (20X100:PLINE (list (list 3 24) (list 6 24) (list 6 10) (list 6 68)))
  (command "_.CIRCLE" (list 3 24 0.0) 0.45)
  (20X100:TEXT 3 22.5 0.30 "GEN 24V")
  (20X100:TEXT 6.4 30 0.30 "DC 24V - Koridor X=6 - NYY 2x6mm2")
  ;; PLN 220V - Merah - X=10 & X=14
  (command "_.LAYER" "_S" "MEP-LISTRIK-PLN" "")
  (20X100:PLINE (list (list 3 24) (list 10 24) (list 10 10) (list 10 100)))
  (20X100:PLINE (list (list 3 24) (list 14 24) (list 14 10) (list 14 100)))
  (20X100:TEXT 10.4 50 0.30 "PLN 220V - X=10 - NYY 3x4mm2")
  (20X100:TEXT 14.4 50 0.30 "PLN 220V - X=14")
  ;; UAP - Magenta - Generator -> Utilitas -> Kuali
  (command "_.LAYER" "_S" "MEP-PIPA-UAP" "")
  (20X100:PLINE (list (list 3 24) (list 6 24) (list 6 52) (list 9.5 52.5) (list 13 59)))
  (20X100:TEXT 6.4 52 0.30 "UAP Sch40 2in - Utilitas Manifold X8-11/Y52-53")
  (20X100:TEXT 13 59.5 0.30 "-> Kuali Raksasa 120cm")
  ;; IPAL 8in - Hijau - X=12 Y52 -> Y96 -> Bak IPAL
  (command "_.LAYER" "_S" "MEP-IPAL-8IN" "")
  (20X100:PLINE (list (list 12 52) (list 12 96) (list 10 96)))
  (20X100:RECT 6 92 14 100)
  (20X100:TEXT 10 96 0.32 "BAK IPAL Y92-100")
  (20X100:TEXT 12.4 80 0.30 "IPAL 8in PVC AW - X=12 - slope 1,5%")
  ;; WC -> Septic terpisah - Abu-abu putus-putus
  (command "_.LAYER" "_S" "MEP-WC-SEPTIC" "")
  (20X100:PLINE (list (list 18.5 66) (list 18.5 70) (list 16 70)))
  (20X100:TEXT 18.5 71 0.28 "WC -> Septic Terpisah - JANGAN ke IPAL")
  ;; Judul
  (command "_.LAYER" "_S" "AR-TEKS" "")
  (20X100:TEXT-C 10 -1.2 0.45 "MEP - DC Kuning / PLN Merah / UAP Ungu / IPAL Hijau - WC Terpisah")
  (20X100:TEXT-C 10 -1.8 0.30 "Jarak tray PLN min. 30cm dari pipa uap - Waterglass -> netralisasi dulu - Kimia -> bak ekualisasi dulu")
  (princ)
)

;; ---- COMMAND UTAMA ----
(defun c:DENAH20X100 ( / ) (20X100:DRAW-DENAH) (princ "\nDENAH 25 RUANGAN SELESAI - Han - Cek layer AR-RUANG / AR-INDUK") (princ))
(defun c:STRUKTUR20X100 ( / ) (20X100:DRAW-STRUKTUR) (princ "\nSTRUKTUR SELESAI - Han - Cek layer STR-KOLOM / STR-FOOTPLATE / STR-AS") (princ))
(defun c:MEP20X100 ( / ) (20X100:DRAW-MEP) (princ "\nMEP SELESAI - Han - Cek layer MEP-LISTRIK-DC / PLN / UAP / IPAL") (princ))
(defun c:ALL20X100 ( / ) (20X100:DRAW-DENAH) (20X100:DRAW-STRUKTUR) (20X100:DRAW-MEP) (princ "\nALL SELESAI - Han - Denah + Struktur + MEP") (princ))
(defun c:CLEAR20X100 ( / )
  (command "_.ERASE" "_ALL" "")
  (princ "\nCLEAR SELESAI - Han - Semua terhapus, gambar lagi pakai ALL20X100") (princ)
)
(princ "\nLoaded: DENAH 20x100 V12 - Ketik DENAH20X100 / STRUKTUR20X100 / MEP20X100 / ALL20X100 - Han")
(princ)
