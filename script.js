/* =====================================================
   LUXORA - SCRIPT.JS
   PROFESYONEL SEPET + FAVORİ SİSTEMİ
   LocalStorage destekli
===================================================== */


/* =====================================================
   ÜRÜN KATALOĞU
===================================================== */

const luxoraUrunler = {

    "altin-yuzuk": {
        id: "altin-yuzuk",
        ad: "Altın Yüzük",
        fiyat: 12500,
        fotograf: "images/altin-yuzuk.jpg",
        sayfa: "urun-yuzuk.html"
    },

    "altin-kolye": {
        id: "altin-kolye",
        ad: "Altın Kolye",
        fiyat: 18750,
        fotograf: "images/altin-kolye.jpg",
        sayfa: "urun-kolye.html"
    },

    "altin-bileklik": {
        id: "altin-bileklik",
        ad: "Altın Bileklik",
        fiyat: 15900,
        fotograf: "images/altin-bileklik.jpg",
        sayfa: "urun-bileklik.html"
    },

    "altin-kupe": {
        id: "altin-kupe",
        ad: "Altın Küpe",
        fiyat: 9500,
        fotograf: "images/altin-kupe.jpg",
        sayfa: "urun-kupe.html"
    }

};


/* =====================================================
   LOCAL STORAGE
===================================================== */

const SEPET_KEY = "luxoraSepet";
const FAVORI_KEY = "luxoraFavoriler";


function guvenliJSONOku(key, varsayilan) {

    try {

        const veri = localStorage.getItem(key);

        if (!veri) {
            return varsayilan;
        }

        const parsed = JSON.parse(veri);

        return parsed;

    } catch (hata) {

        console.warn(
            "Luxora LocalStorage okunamadı:",
            key,
            hata
        );

        return varsayilan;
    }

}


/* =====================================================
   SEPET
===================================================== */

let sepet = guvenliJSONOku(
    SEPET_KEY,
    []
);


/* =====================================================
   FAVORİLER
===================================================== */

let favoriler = guvenliJSONOku(
    FAVORI_KEY,
    []
);


/* =====================================================
   VERİLERİ TEMİZLE / NORMALLEŞTİR
===================================================== */

function verileriDuzenle() {

    /* -------------------------
       SEPET
    ------------------------- */

    if (!Array.isArray(sepet)) {
        sepet = [];
    }

    sepet = sepet
        .filter(urun => urun && urun.ad)
        .map(urun => {

            const adet =
                Number(urun.adet);

            return {

                id:
                    urun.id ||
                    urunBulIdIsimden(urun.ad),

                ad:
                    urun.ad,

                fiyat:
                    Number(urun.fiyat) || 0,

                fotograf:
                    urun.fotograf || "",

                adet:
                    Number.isFinite(adet) && adet > 0
                        ? Math.floor(adet)
                        : 1

            };

        });


    /* -------------------------
       FAVORİLER
    ------------------------- */

    if (!Array.isArray(favoriler)) {
        favoriler = [];
    }

    favoriler = favoriler
        .filter(urun => urun && urun.id)
        .map(urun => {

            const katalogUrun =
                urunBul(urun.id);

            if (katalogUrun) {
                return {
                    id: katalogUrun.id,
                    ad: katalogUrun.ad,
                    fiyat: katalogUrun.fiyat,
                    fotograf: katalogUrun.fotograf,
                    sayfa: katalogUrun.sayfa
                };
            }

            return urun;

        });


    sepetiKaydet();
    favorileriKaydet();

}


/* =====================================================
   KAYDET
===================================================== */

function sepetiKaydet() {

    try {

        localStorage.setItem(
            SEPET_KEY,
            JSON.stringify(sepet)
        );

    } catch (hata) {

        console.error(
            "Luxora sepet kaydedilemedi:",
            hata
        );

    }

}


function favorileriKaydet() {

    try {

        localStorage.setItem(
            FAVORI_KEY,
            JSON.stringify(favoriler)
        );

    } catch (hata) {

        console.error(
            "Luxora favoriler kaydedilemedi:",
            hata
        );

    }

}


/* =====================================================
   ÜRÜN BUL
===================================================== */

function urunBul(id) {

    return luxoraUrunler[id] || null;

}


/* =====================================================
   İSİMDEN ÜRÜN ID BUL
   Eski LocalStorage verileri için
===================================================== */

function urunBulIdIsimden(ad) {

    const urun =
        Object.values(luxoraUrunler)
            .find(item => item.ad === ad);

    return urun ? urun.id : null;

}


/* =====================================================
   PARA FORMATLA
===================================================== */

function paraFormatla(fiyat) {

    return Number(fiyat || 0)
        .toLocaleString(
            "tr-TR"
        ) + " TL";

}


/* =====================================================
   =====================================================
   FAVORİ SİSTEMİ
   =====================================================
   ===================================================== */


/* =====================================================
   FAVORİDE Mİ?
===================================================== */

function favorideMi(id) {

    return favoriler.some(
        urun => urun.id === id
    );

}


/* =====================================================
   FAVORİ TOGGLE
===================================================== */

function favoriToggle(id) {

    const urun =
        urunBul(id);


    if (!urun) {

        console.error(
            "Luxora: Ürün bulunamadı:",
            id
        );

        return;

    }


    const mevcutIndex =
        favoriler.findIndex(
            item => item.id === id
        );


    /* ---------------------------------
       FAVORİDEN ÇIKAR
    --------------------------------- */

    if (mevcutIndex !== -1) {

        favoriler.splice(
            mevcutIndex,
            1
        );

        favorileriKaydet();

        favoriArayuzunuGuncelle();

        toastGoster(
            "Favorilerden çıkarıldı",
            urun.ad +
            " favorilerinizden çıkarıldı."
        );

        return;

    }


    /* ---------------------------------
       FAVORİYE EKLE
    --------------------------------- */

    favoriler.push({

        id: urun.id,

        ad: urun.ad,

        fiyat: urun.fiyat,

        fotograf: urun.fotograf,

        sayfa: urun.sayfa

    });


    favorileriKaydet();

    favoriArayuzunuGuncelle();

    toastGoster(
        "Favorilere eklendi",
        urun.ad +
        " favorilerinize eklendi."
    );

}


/* =====================================================
   FAVORİ ARAYÜZÜ
===================================================== */

function favoriArayuzunuGuncelle() {

    favoriSayisiniGuncelle();

    favoriButonlariniGuncelle();

    favorileriGuncelle();

}


/* =====================================================
   FAVORİ SAYISI
===================================================== */

function favoriSayisiniGuncelle() {

    const sayac =
        document.getElementById(
            "favori-sayisi"
        );


    if (!sayac) return;


    sayac.textContent =
        favoriler.length;

}


/* =====================================================
   FAVORİ BUTONLARI
===================================================== */

function favoriButonlariniGuncelle() {

    const butonlar =
        document.querySelectorAll(
            ".favori-btn"
        );


    butonlar.forEach(
        button => {

            const id =
                button.dataset.urunId;


            if (!id) return;


            const aktif =
                favorideMi(id);


            if (aktif) {

                button.classList.add(
                    "aktif"
                );

                button.textContent =
                    "♥";

                button.setAttribute(
                    "aria-label",
                    "Favorilerden çıkar"
                );

                button.setAttribute(
                    "aria-pressed",
                    "true"
                );

            } else {

                button.classList.remove(
                    "aktif"
                );

                button.textContent =
                    "♡";

                button.setAttribute(
                    "aria-label",
                    "Favorilere ekle"
                );

                button.setAttribute(
                    "aria-pressed",
                    "false"
                );

            }

        }
    );


    /* HEADER KALBİ */

    const headerKalp =
        document.getElementById(
            "header-favori-ikon"
        );


    if (headerKalp) {

        headerKalp.textContent =
            favoriler.length > 0
                ? "♥"
                : "♡";

    }

}


/* =====================================================
   FAVORİ PANELİNİ AÇ
===================================================== */

function favorileriGoster() {

    const panel =
        document.getElementById(
            "favori-panel"
        );

    const overlay =
        document.getElementById(
            "favori-overlay"
        );


    if (!panel) return;


    favorileriGuncelle();


    panel.classList.add(
        "acik"
    );


    if (overlay) {

        overlay.classList.add(
            "acik"
        );

    }


    document.body.style.overflow =
        "hidden";

}


/* =====================================================
   FAVORİ PANELİNİ KAPAT
===================================================== */

function favorileriKapat() {

    const panel =
        document.getElementById(
            "favori-panel"
        );

    const overlay =
        document.getElementById(
            "favori-overlay"
        );


    if (panel) {

        panel.classList.remove(
            "acik"
        );

    }


    if (overlay) {

        overlay.classList.remove(
            "acik"
        );

    }


    if (
        !document
            .getElementById(
                "sepet-panel"
            )
            ?.classList.contains("acik")
    ) {

        document.body.style.overflow =
            "";

    }

}


/* =====================================================
   FAVORİLERİ GÖSTER
===================================================== */

function favorileriGuncelle() {

    const alan =
        document.getElementById(
            "favori-urunler"
        );


    if (!alan) return;


    /* ---------------------------------
       BOŞ FAVORİ
    --------------------------------- */

    if (favoriler.length === 0) {

        alan.innerHTML = `

            <div class="bos-favori">

                <span>♡</span>

                <h3>
                    Favorileriniz Boş
                </h3>

                <p>
                    Beğendiğiniz ürünleri
                    favorilerinize ekleyin.
                </p>

            </div>

        `;

        return;

    }


    /* ---------------------------------
       ÜRÜNLER
    --------------------------------- */

    alan.innerHTML =
        favoriler.map(
            (urun, index) => `

            <div
                class="favori-urun"
                data-favori-id="${urun.id}">

                <a
                    href="${urun.sayfa}"
                    class="favori-urun-foto">

                    <img
                        src="${urun.fotograf}"
                        alt="${urun.ad}"
                        loading="lazy">

                </a>


                <div class="favori-urun-bilgi">

                    <span>
                        LUXORA
                    </span>

                    <strong>
                        ${urun.ad}
                    </strong>

                    <p>
                        ${paraFormatla(urun.fiyat)}
                    </p>

                </div>


                <div class="favori-urun-islem">

                    <button
                        type="button"
                        class="favori-sepet-btn"
                        onclick="favoridenSepeteEkle(${index})">

                        Sepete Ekle

                    </button>


                    <button
                        type="button"
                        class="favori-sil-btn"
                        onclick="favoridenSil(${index})"
                        aria-label="Favoriden çıkar">

                        ♥

                    </button>

                </div>

            </div>

        `
        ).join("");

}


/* =====================================================
   FAVORİDEN SİL
===================================================== */

function favoridenSil(index) {

    if (!favoriler[index]) return;


    const urun =
        favoriler[index];


    favoriler.splice(
        index,
        1
    );


    favorileriKaydet();

    favoriArayuzunuGuncelle();


    toastGoster(
        "Favorilerden çıkarıldı",
        urun.ad +
        " favorilerinizden çıkarıldı."
    );

}


/* =====================================================
   FAVORİDEN SEPETE EKLE
===================================================== */

function favoridenSepeteEkle(index) {

    const favori =
        favoriler[index];


    if (!favori) return;


    const urun =
        urunBul(favori.id);


    if (!urun) {

        console.error(
            "Luxora: Favori ürünü katalogda bulunamadı:",
            favori.id
        );

        return;

    }


    sepeteEkle(
        urun.id,
        urun.ad,
        urun.fiyat,
        urun.fotograf
    );

}


/* =====================================================
   =====================================================
   SEPET SİSTEMİ
   =====================================================
   ===================================================== */


/* =====================================================
   SEPETE EKLE
===================================================== */

function sepeteEkle(
    idOrAd,
    adOrFiyat,
    fiyatOrFotograf,
    fotografParam
) {

    let id;
    let urunAdi;
    let fiyat;
    let fotograf;


    /* ---------------------------------
       YENİ SİSTEM
       sepeteEkle(id, ad, fiyat, fotograf)
    --------------------------------- */

    if (
        typeof fiyatOrFotograf === "number" ||
        typeof fiyatOrFotograf === "string"
    ) {

        id =
            idOrAd;

        urunAdi =
            adOrFiyat;

        fiyat =
            Number(fiyatOrFotograf);

        fotograf =
            fotografParam || "";

    }

    /* ---------------------------------
       ESKİ SİSTEMİ DE DESTEKLE
       sepeteEkle(ad, fiyat, fotograf)
    --------------------------------- */

    else {

        urunAdi =
            idOrAd;

        fiyat =
            Number(adOrFiyat);

        fotograf =
            fiyatOrFotograf || "";

        id =
            urunBulIdIsimden(
                urunAdi
            );

    }


    /* ---------------------------------
       KATALOGDAN BİLGİ TAMAMLA
    --------------------------------- */

    const katalogUrun =
        id
            ? urunBul(id)
            : null;


    if (katalogUrun) {

        id =
            katalogUrun.id;

        urunAdi =
            katalogUrun.ad;

        fiyat =
            katalogUrun.fiyat;

        fotograf =
            katalogUrun.fotograf;

    }


    if (!urunAdi) {

        console.error(
            "Luxora: Sepete eklenecek ürün bulunamadı."
        );

        return;

    }


    /* ---------------------------------
       AYNI ÜRÜNÜ BUL
    --------------------------------- */

    const mevcut =
        sepet.find(
            urun =>
                (
                    id &&
                    urun.id === id
                ) ||
                (
                    !id &&
                    urun.ad === urunAdi
                )
        );


    /* ---------------------------------
       VARSA ADET ARTIR
    --------------------------------- */

    if (mevcut) {

        mevcut.adet =
            Number(mevcut.adet || 0) + 1;

    }

    /* ---------------------------------
       YOKSA YENİ ÜRÜN
    --------------------------------- */

    else {

        sepet.push({

            id: id || null,

            ad: urunAdi,

            fiyat: fiyat,

            fotograf: fotograf,

            adet: 1

        });

    }


    sepetiKaydet();

    sepetiGuncelle();


    toastGoster(
        "Ürün sepete eklendi",
        urunAdi +
        " sepetinize eklendi."
    );

}


/* =====================================================
   SEPETİ AÇ
===================================================== */

function sepetiAc() {

    const panel =
        document.getElementById(
            "sepet-panel"
        );

    const overlay =
        document.getElementById(
            "sepet-overlay"
        );


    if (panel) {

        panel.classList.add(
            "acik"
        );

    }


    if (overlay) {

        overlay.classList.add(
            "acik"
        );

    }


    document.body.style.overflow =
        "hidden";

}


/* =====================================================
   SEPETİ KAPAT
===================================================== */

function sepetiKapat() {

    const panel =
        document.getElementById(
            "sepet-panel"
        );

    const overlay =
        document.getElementById(
            "sepet-overlay"
        );


    if (panel) {

        panel.classList.remove(
            "acik"
        );

    }


    if (overlay) {

        overlay.classList.remove(
            "acik"
        );

    }


    if (
        !document
            .getElementById(
                "favori-panel"
            )
            ?.classList.contains("acik")
    ) {

        document.body.style.overflow =
            "";

    }

}


/* =====================================================
   SEPET GÜNCELLE
===================================================== */

function sepetiGuncelle() {

    const alan =
        document.getElementById(
            "sepet-urunler"
        );

    const sayac =
        document.getElementById(
            "sepet-sayisi"
        );

    const toplam =
        document.getElementById(
            "sepet-toplam"
        );


    let toplamAdet = 0;

    let toplamFiyat = 0;


    sepet.forEach(
        urun => {

            const adet =
                Number(urun.adet) || 0;

            const fiyat =
                Number(urun.fiyat) || 0;


            toplamAdet +=
                adet;

            toplamFiyat +=
                fiyat * adet;

        }
    );


    /* ---------------------------------
       HEADER SAYACI
    --------------------------------- */

    if (sayac) {

        sayac.textContent =
            toplamAdet;

    }


    if (!alan || !toplam) return;


    /* ---------------------------------
       BOŞ SEPET
    --------------------------------- */

    if (sepet.length === 0) {

        alan.innerHTML = `

            <div class="bos-sepet">

                <span>
                    ◇
                </span>

                <h3>
                    Sepetiniz Boş
                </h3>

                <p>
                    Beğendiğiniz ürünleri
                    sepetinize ekleyin.
                </p>

            </div>

        `;


        toplam.textContent =
            "0 TL";

        return;

    }


    /* ---------------------------------
       ÜRÜNLER
    --------------------------------- */

    alan.innerHTML =
        sepet.map(
            (urun, index) => {

                const urunToplam =
                    Number(urun.fiyat) *
                    Number(urun.adet);


                return `

                    <div class="sepet-urun">

                        <div class="sepet-urun-foto">

                            <img
                                src="${urun.fotograf}"
                                alt="${urun.ad}"
                                loading="lazy">

                        </div>


                        <div class="sepet-urun-bilgi">

                            <strong>
                                ${urun.ad}
                            </strong>

                            <p>
                                ${paraFormatla(urun.fiyat)}
                            </p>


                            <div class="adet-kontrol">

                                <button
                                    type="button"
                                    onclick="adetAzalt(${index})"
                                    aria-label="Adet azalt">

                                    −

                                </button>


                                <span>
                                    ${urun.adet}
                                </span>


                                <button
                                    type="button"
                                    onclick="adetArtir(${index})"
                                    aria-label="Adet artır">

                                    +

                                </button>

                            </div>

                        </div>


                        <div class="sepet-urun-sag">

                            <strong>
                                ${paraFormatla(urunToplam)}
                            </strong>


                            <button
                                type="button"
                                class="sil-btn"
                                onclick="urunSil(${index})"
                                aria-label="Ürünü sil">

                                🗑️

                            </button>

                        </div>

                    </div>

                `;

            }
        ).join("");


    /* ---------------------------------
       TOPLAM
    --------------------------------- */

    toplam.textContent =
        paraFormatla(
            toplamFiyat
        );

}


/* =====================================================
   ADET ARTIR
===================================================== */

function adetArtir(index) {

    if (!sepet[index]) return;


    sepet[index].adet =
        Number(sepet[index].adet || 0) + 1;


    sepetiKaydet();

    sepetiGuncelle();

}


/* =====================================================
   ADET AZALT
===================================================== */

function adetAzalt(index) {

    if (!sepet[index]) return;


    const urun =
        sepet[index];


    const mevcutAdet =
        Number(urun.adet || 1);


    if (mevcutAdet > 1) {

        urun.adet =
            mevcutAdet - 1;

    }

    else {

        sepet.splice(
            index,
            1
        );

    }


    sepetiKaydet();

    sepetiGuncelle();

}


/* =====================================================
   ÜRÜN SİL
===================================================== */

function urunSil(index) {

    if (!sepet[index]) return;


    const urun =
        sepet[index];


    sepet.splice(
        index,
        1
    );


    sepetiKaydet();

    sepetiGuncelle();


    toastGoster(
        "Ürün kaldırıldı",
        urun.ad +
        " sepetten kaldırıldı."
    );

}


/* =====================================================
   =====================================================
   TOAST
   =====================================================
   ===================================================== */

function toastGoster(
    baslik,
    mesaj
) {

    const toast =
        document.getElementById(
            "toast"
        );

    const toastBaslik =
        document.getElementById(
            "toast-baslik"
        );

    const toastMesaj =
        document.getElementById(
            "toast-mesaj"
        );


    if (!toast) return;


    if (toastBaslik) {

        toastBaslik.textContent =
            baslik;

    }


    if (toastMesaj) {

        toastMesaj.textContent =
            mesaj;

    }


    toast.classList.add(
        "goster"
    );


    clearTimeout(
        window.luxoraToastTimer
    );


    window.luxoraToastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "goster"
                );

            },
            3000
        );

}


/* =====================================================
   ESC TUŞU
   Panel kapatma
===================================================== */

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key !== "Escape") {
            return;
        }


        favorileriKapat();

        sepetiKapat();

    }
);


/* =====================================================
   SAYFA AÇILDIĞINDA
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /* Eski kayıtları yeni sisteme uyarla */

        verileriDuzenle();


        /* Sepet */

        sepetiGuncelle();


        /* Favoriler */

        favoriArayuzunuGuncelle();

    }
);