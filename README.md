# 🗺️ Peta Bintan GIS (Geographic Information System)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python Version](https://img.shields.io/badge/python-3.9%20%7C%203.10-blue.svg)](https://www.python.org/)
[![Framework](https://img.shields.io/badge/framework-Flask-black.svg)](https://flask.palletsprojects.com/)

Peta Bintan GIS adalah sebuah platform berbasis web sumber terbuka (open-source) yang dirancang untuk melakukan pemetaan digital, visualisasi data spasial, dan klasifikasi wilayah kepulauan Bintan serta Tanjung Pinang. Menggunakan ekosistem Python, proyek ini mengintegrasikan pemrosesan data geografis modern dengan kerangka kerja web yang ringan untuk menyediakan platform analisis wilayah yang interaktif.

Proyek ini dibangun dengan visi mendukung riset wilayah, teknologi hijau, serta mempermudah komunitas dalam mengakses basis data geografis open-source yang terstruktur.

---

## ✨ Fitur Utama

- **Visualisasi Spasial Interaktif**: Merender peta wilayah Bintan secara dinamis dengan layer peta yang dapat disesuaikan (Satelit, Terrain, OpenStreetMap) memanfaatkan pustaka Folium.
- **Manajemen Data GeoJSON**: Integrasi dataset spasial terstruktur untuk batas wilayah, jaringan jalan, dan titik koordinat penting.
- **Klasifikasi & Analisis Wilayah**: Dukungan backend untuk integrasi model klasifikasi spasial guna menganalisis karakteristik wilayah kepulauan.
- **Arsitektur Modular**: Struktur kode berbasis Flask yang bersih, mempermudah pengembang lain untuk berkontribusi atau melakukan replikasi untuk wilayah lain.

---

## 🛠️ Tech Stack

Proyek ini memanfaatkan teknologi berikut untuk memastikan performa pengolahan data spasial yang efisien:

- **Backend Framework**: Python Flask
- **Map Rendering**: Folium & Jinja2
- **Geospatial Data Handling**: GeoPandas / JSON (GeoJSON format)
- **Frontend Styler**: HTML5, CSS3, Bootstrap

---

## 🚀 Struktur Repositori

```text
├── app/
│   ├── static/          # Berkas CSS, JS, dan Gambar
│   ├── templates/       # Template HTML untuk visualisasi web
│   ├── data/            # Dataset spasial (.geojson, .json)
│   └── routes.py        # Logika routing Flask dan pemrosesan peta
├── config.py            # Konfigurasi aplikasi
├── run.py               # Entry point aplikasi
├── requirements.txt     # Daftar dependensi pustaka Python
└── README.md            # Dokumentasi proyek

