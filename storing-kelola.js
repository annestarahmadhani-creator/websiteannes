(function () {
  var STORAGE_KEY = "grida_storing_data_v3";
  var modeHapus = false;
  var daftarStoring = [];

  function esc(teks) {
    return String(teks || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function warnaBadge(status) {
    var s = String(status || "").toLowerCase();
    if (s.indexOf("selesai") !== -1) {
      return "background:#fff3cd;color:#664d03;";
    }
    if (s.indexOf("jadwal") !== -1 || s.indexOf("akan") !== -1) {
      return "background:#e7f1ff;color:#0d6efd;";
    }
    return "background:#d1e7dd;color:#0f5132;";
  }

  function buatElemenUI() {
    var container = document.querySelector(".container") || document.body;

    var bar = document.createElement("div");
    bar.id = "gridaStoringBar";
    bar.style.cssText = "margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;align-items:center;";
    bar.innerHTML =
      '<button type="button" id="btnModeHapusStoring" style="padding:8px 14px;border:1px solid #cbd5e1;background:#ffffff;color:#212529;border-radius:6px;font-weight:600;font-size:13px;cursor:pointer;">Mode Hapus Storing</button>' +
      '<button type="button" id="btnTambahStoring" style="padding:8px 16px;border:none;background:#0d6efd;color:#ffffff;border-radius:6px;font-weight:600;font-size:13px;cursor:pointer;">+ Tambah Storing</button>';

    container.appendChild(bar);

    var modal = document.createElement("div");
    modal.id = "modalTambahStoring";
    modal.style.cssText = "display:none;position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:99999;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML =
      '<div style="background:#ffffff;width:100%;max-width:480px;border-radius:10px;padding:20px;box-shadow:0 15px 35px rgba(0,0,0,0.25);text-align:left;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
          '<h3 style="font-size:18px;font-weight:700;color:#212529;margin:0;">Tambah Jadwal Storing</h3>' +
          '<button type="button" id="btnTutupModalStoring" style="border:none;background:transparent;font-size:22px;line-height:1;color:#6c757d;cursor:pointer;">&times;</button>' +
        "</div>" +
        '<div style="display:flex;flex-direction:column;gap:11px;">' +
          '<div><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Hari / Tanggal</label>' +
          '<input type="text" id="inpTanggalStoring" placeholder="Contoh: Kamis, 10 Desember 2026" style="width:100%;padding:8px 10px;border:1px solid #ced4da;border-radius:6px;font-size:14px;"></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Jam</label>' +
          '<input type="text" id="inpJamStoring" placeholder="Contoh: 08:00 - 14:00" style="width:100%;padding:8px 10px;border:1px solid #ced4da;border-radius:6px;font-size:14px;"></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Kegiatan / Kelas</label>' +
          '<input type="text" id="inpKegiatanStoring" placeholder="Contoh: Praktik Kerja Lapangan" style="width:100%;padding:8px 10px;border:1px solid #ced4da;border-radius:6px;font-size:14px;"></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Lokasi / Industri</label>' +
          '<input type="text" id="inpLokasiStoring" placeholder="Contoh: Bengkel Teknik Grida" style="width:100%;padding:8px 10px;border:1px solid #ced4da;border-radius:6px;font-size:14px;"></div>' +
          '<div><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px;">Status</label>' +
          '<select id="inpStatusStoring" style="width:100%;padding:8px 10px;border:1px solid #ced4da;border-radius:6px;font-size:14px;background:#fff;">' +
            '<option value="Berlangsung">Berlangsung</option>' +
            '<option value="Terjadwal">Terjadwal</option>' +
            '<option value="Selesai">Selesai</option>' +
          "</select></div>" +
          '<div id="errStoring" style="display:none;color:#dc3545;font-size:12px;font-weight:600;"></div>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">' +
            '<button type="button" id="btnBatalStoring" style="padding:8px 14px;border:1px solid #ced4da;background:#f8f9fa;color:#212529;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">Batal</button>' +
            '<button type="button" id="btnSimpanStoring" style="padding:8px 16px;border:none;background:#198754;color:#ffffff;border-radius:6px;font-size:13px;font-weight:600;cursor:pointer;">Simpan Storing</button>' +
          "</div>" +
        "</div>" +
      "</div>";

    document.body.appendChild(modal);
  }

  function ambilBarisAwal(tbody) {
    var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));
    return rows.map(function (tr, i) {
      var td = tr.querySelectorAll("td");
      var badge = tr.querySelector(".badge-status");
      return {
        id: "awal-" + (i + 1) + "-" + Math.random().toString(36).slice(2, 6),
        tanggal: td[0] ? td[0].innerText.trim() : "",
        jam: td[1] ? td[1].innerText.trim() : "",
        kegiatan: td[2] ? td[2].innerText.trim() : "",
        lokasi: td[3] ? td[3].innerText.trim() : "",
        status: badge ? badge.innerText.trim() : (td[4] ? td[4].innerText.trim() : "Berlangsung")
      };
    });
  }

  function muatData(tbody) {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    var awal = ambilBarisAwal(tbody);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(awal));
    } catch (e) {}
    return awal;
  }

  function simpanData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      var htmlTabel = data.map(function (item) {
        return (
          "<tr>" +
            "<td>" + esc(item.tanggal) + "</td>" +
            "<td>" + esc(item.jam) + "</td>" +
            "<td>" + esc(item.kegiatan) + "</td>" +
            "<td>" + esc(item.lokasi) + "</td>" +
            '<td><span class="badge-status" style="' + warnaBadge(item.status) + '">' + esc(item.status) + "</span></td>" +
          "</tr>"
        );
      }).join("");
      localStorage.setItem("storing_data", htmlTabel);
    } catch (e) {}
  }

  function renderTabel(tbody) {
    tbody.innerHTML = "";
    daftarStoring.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + esc(item.tanggal) + "</td>" +
        '<td style="white-space:pre-line;">' + esc(item.jam) + "</td>" +
        "<td>" + esc(item.kegiatan) + "</td>" +
        "<td>" + esc(item.lokasi) + "</td>" +
        "<td>" +
          '<span class="badge-status" style="' + warnaBadge(item.status) + '">' + esc(item.status) + "</span>" +
          '<button type="button" data-hapus-id="' + esc(item.id) + '" ' +
            'style="display:' + (modeHapus ? "inline-block" : "none") + ';margin-left:8px;background:#dc3545;color:#ffffff;border:none;border-radius:6px;padding:4px 9px;font-size:12px;font-weight:600;cursor:pointer;">' +
            "Hapus" +
          "</button>" +
        "</td>";
      tbody.appendChild(tr);
    });
  }

  function mulai() {
    var tbody = document.getElementById("storingTableBody");
    if (!tbody) return;

    buatElemenUI();
    daftarStoring = muatData(tbody);
    simpanData(daftarStoring);
    renderTabel(tbody);

    var modal = document.getElementById("modalTambahStoring");
    var btnTambah = document.getElementById("btnTambahStoring");
    var btnTutup = document.getElementById("btnTutupModalStoring");
    var btnBatal = document.getElementById("btnBatalStoring");
    var btnSimpan = document.getElementById("btnSimpanStoring");
    var btnModeHapus = document.getElementById("btnModeHapusStoring");
    var errBox = document.getElementById("errStoring");

    function buka() {
      errBox.style.display = "none";
      errBox.textContent = "";
      modal.style.display = "flex";
      document.getElementById("inpTanggalStoring").focus();
    }

    function tutup() {
      modal.style.display = "none";
      document.getElementById("inpTanggalStoring").value = "";
      document.getElementById("inpJamStoring").value = "";
      document.getElementById("inpKegiatanStoring").value = "";
      document.getElementById("inpLokasiStoring").value = "";
    }

    btnTambah.onclick = buka;
    btnTutup.onclick = tutup;
    btnBatal.onclick = tutup;
    modal.onclick = function (e) {
      if (e.target === modal) tutup();
    };

    btnModeHapus.onclick = function () {
      modeHapus = !modeHapus;
      btnModeHapus.textContent = modeHapus ? "Selesai Hapus" : "Mode Hapus Storing";
      btnModeHapus.style.background = modeHapus ? "#dc3545" : "#ffffff";
      btnModeHapus.style.color = modeHapus ? "#ffffff" : "#212529";
      btnModeHapus.style.borderColor = modeHapus ? "#dc3545" : "#cbd5e1";
      renderTabel(tbody);
    };

    btnSimpan.onclick = function () {
      var tanggal = document.getElementById("inpTanggalStoring").value.trim();
      var jam = document.getElementById("inpJamStoring").value.trim();
      var kegiatan = document.getElementById("inpKegiatanStoring").value.trim();
      var lokasi = document.getElementById("inpLokasiStoring").value.trim();
      var status = document.getElementById("inpStatusStoring").value.trim();

      if (!tanggal || !jam || !kegiatan || !lokasi) {
        errBox.textContent = "Lengkapi semua kolom terlebih dahulu.";
        errBox.style.display = "block";
        return;
      }

      daftarStoring.push({
        id: "st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        tanggal: tanggal,
        jam: jam,
        kegiatan: kegiatan,
        lokasi: lokasi,
        status: status
      });

      simpanData(daftarStoring);
      renderTabel(tbody);
      tutup();
    };

    tbody.onclick = function (e) {
      var el = e.target;
      while (el && el !== tbody && !el.getAttribute("data-hapus-id")) {
        el = el.parentNode;
      }
      if (!el || !el.getAttribute) return;
      var idTarget = el.getAttribute("data-hapus-id");
      if (!idTarget) return;

      var item = daftarStoring.find(function (x) { return x.id === idTarget; });
      if (!confirm('Hapus jadwal "' + (item ? item.kegiatan : "ini") + '"?')) return;

      daftarStoring = daftarStoring.filter(function (x) { return x.id !== idTarget; });
      simpanData(daftarStoring);
      renderTabel(tbody);
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();