"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Tier = {
  amount: number;
  label: string;
  blurb: string;
};

const TIERS: Tier[] = [
  { amount: 50, label: "Akşam Birası Fonu", blurb: "Bir tur ısmarlayacak kadar." },
  { amount: 120, label: "Flört Motoru Yakıt Bedeli", blurb: "Uygulamalar ücretsiz değil, umut da öyle." },
  { amount: 250, label: "Kişisel Bakım Bütçesi", blurb: "Kuaför, parfüm, öz güven." },
  { amount: 500, label: "Aylık Çapkınlık Operasyonu", blurb: "Masraf kalemi geniştir." },
  { amount: 1000, label: "Efsane Gece Sponsorluğu", blurb: "Tarihe geçecek bir akşam." },
  { amount: 2500, label: "Yaşam Tarzı Ortaklığı", blurb: "İsminiz plaket olur (olmaz)." },
];

const IBAN_FEE = 7.5;
const FAKE_IBAN = "TR85 0015 7000 0000 0121 1516 85";

const GALLERY = [
  {
    src: "/images/dodo-1.jpg",
    caption: "Vaka İncelemesi №1",
    note: "Bekarlığın ağırlığını yüzünde taşıyan bir bekar.",
  },
  {
    src: "/images/dodo-2.jpg",
    caption: "Vaka İncelemesi №2",
    note: "Saha araştırması: gece, sokak, umut arayışı.",
  },
  {
    src: "/images/dodo-3.png",
    caption: "Vaka İncelemesi №3",
    note: "Doğal ortamında, envanter başında.",
  },
];

export default function Home() {
  const [selected, setSelected] = useState<Tier | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "done">("idle");
  const [receipt, setReceipt] = useState("");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;

    const onLoaded = () => setDuration(audio.duration || 0);
    const onTime = () => setCurrentTime(audio.currentTime);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTime);
    if (audio.readyState >= 1) onLoaded();

    // Browsers block unmuted autoplay, so start muted and unmute on the
    // first user interaction anywhere on the page (near-instant in practice).
    audio.muted = true;
    audio.play().then(() => setMusicPlaying(true)).catch(() => {});

    const unmute = () => {
      audio.muted = false;
      if (audio.paused) audio.play().then(() => setMusicPlaying(true));
      else setMusicPlaying(true);
      window.removeEventListener("pointerdown", unmute);
      window.removeEventListener("keydown", unmute);
      window.removeEventListener("scroll", unmute);
    };
    window.addEventListener("pointerdown", unmute);
    window.addEventListener("keydown", unmute);
    window.addEventListener("scroll", unmute, { passive: true });

    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTime);
      window.removeEventListener("pointerdown", unmute);
      window.removeEventListener("keydown", unmute);
      window.removeEventListener("scroll", unmute);
    };
  }, []);

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    if (audio.paused) {
      audio.play().then(() => setMusicPlaying(true));
    } else {
      audio.pause();
      setMusicPlaying(false);
    }
  }

  function seekMusic(value: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }

  function formatTime(t: number) {
    if (!Number.isFinite(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  }

  function openDonation(tier: Tier) {
    setSelected(tier);
    setStatus("processing");
    setReceipt(`DODO-${Math.floor(100000 + Math.random() * 899999)}`);
  }

  function openCustom() {
    const value = parseFloat(customAmount.replace(",", "."));
    if (!value || value <= 0) return;
    openDonation({
      amount: value,
      label: "Özgür İrade Bağışı",
      blurb: "Miktarı siz belirlediniz, hesabı biz.",
    });
  }

  useEffect(() => {
    if (status !== "processing") return;
    const t = setTimeout(() => setStatus("done"), 1500);
    return () => clearTimeout(t);
  }, [status]);

  function closeModal() {
    setStatus("idle");
    setSelected(null);
    setCustomAmount("");
  }

  return (
    <div className="flex flex-col">
      <audio ref={audioRef} src="/audio/dert-olur.mp3" loop preload="auto" />

      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[#0b0a09]/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <span className="font-display text-base tracking-tight sm:text-lg">
            Dodo<span className="text-[var(--accent)]">Foundation</span>
          </span>

          <div className="order-3 flex w-full items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.03] px-2.5 py-1.5 sm:order-none sm:w-auto sm:gap-2 sm:px-3">
            <button
              onClick={toggleMusic}
              aria-label={musicPlaying ? "Müziği durdur" : "Müziği başlat"}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[#0b0a09] transition hover:brightness-110"
            >
              {musicPlaying ? (
                <svg viewBox="0 0 16 16" width="9" height="9" fill="currentColor">
                  <rect x="2" y="1" width="4" height="14" />
                  <rect x="10" y="1" width="4" height="14" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="9" height="9" fill="currentColor">
                  <polygon points="2,1 15,8 2,15" />
                </svg>
              )}
            </button>
            <span className="w-7 shrink-0 text-right text-[11px] tabular-nums text-[var(--ink-dim)]">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={currentTime}
              onChange={(e) => seekMusic(parseFloat(e.target.value))}
              className="w-full min-w-0 accent-[var(--accent)] sm:w-24 md:w-32"
            />
            <span className="w-7 shrink-0 text-[11px] tabular-nums text-[var(--ink-dim)]">
              {formatTime(duration)}
            </span>
          </div>

          <a
            href="#bagis"
            className="shrink-0 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#0b0a09] transition hover:brightness-110 sm:px-5"
          >
            Bağış Yap
          </a>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
          <div className="animate-rise">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
              Dodo Foundation™ &middot; Kurumsal Bekarlık Girişimi
            </p>
            <h1 className="font-display text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
              Bir adamın onurlu{" "}
              <span className="italic text-[var(--accent)]">bekarlık</span>{" "}
              mücadelesine ortak olun.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[var(--ink-dim)]">
              Bekar arkadaşımız Dodo&rsquo;nun haftalık masrafları, çapkınlık
              giderleri, kişisel bakımı ve gönül işleri Ar-Ge giderleri için kurulmuş resmi
              (değil) yardım kuruluşu.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#bagis"
                className="rounded-full bg-[var(--accent)] px-7 py-3 font-semibold text-[#0b0a09] transition hover:brightness-110"
              >
                Hemen Bağışla
              </a>
              <a
                href="#misyon"
                className="rounded-full border border-[var(--line)] px-7 py-3 font-semibold text-[var(--ink)] transition hover:border-[var(--accent)]"
              >
                Misyonumuzu Oku
              </a>
            </div>
          </div>

          <div className="duotone animate-rise relative aspect-[4/5] w-full rounded-2xl [animation-delay:120ms]">
            <Image
              src="/images/dodo-3.png"
              alt="Dodo, sahada"
              fill
              priority
              className="object-cover"
              sizes="(min-width: 768px) 40vw, 90vw"
            />
            <div className="absolute bottom-5 left-5 z-10">
              <p className="font-display text-sm italic text-white/90">
                &ldquo;Her bağış bir hayale dokunur.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-b border-[var(--line)] bg-[var(--bg-soft)]">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-display text-2xl">
              ₺48.230{" "}
              <span className="text-base font-normal text-[var(--ink-dim)]">
                toplandı &middot; ₺100.000 hedefleniyor
              </span>
            </p>
            <p className="text-sm text-[var(--ink-dim)]">
              Kampanya 12 gün sonra kapanıyor
            </p>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="animate-fill h-full rounded-full bg-[var(--accent)]"
              style={{ width: "48%" }}
            />
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              ["1.842", "Bekar Sever Bağışçı"],
              ["%87", "Çapkınlık Endeksi"],
              ["₺26,20", "Ortalama Bağış"],
              ["0", "Gerçek Ödeme"],
            ].map(([n, l]) => (
              <div key={l}>
                <p className="font-display text-3xl text-[var(--accent)]">{n}</p>
                <p className="mt-1 text-sm text-[var(--ink-dim)]">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section id="misyon" className="border-b border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
            Misyonumuz
          </p>
          <h2 className="font-display max-w-2xl text-3xl leading-tight md:text-4xl">
            Şeffaf, hesap verebilir ve tamamen kurgusal.
          </h2>

          <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3">
            {[
              {
                t: "Haftalık Masraflar",
                d: "Kira, market, taksi ve düzenli çıkan hayat bakım ücretleri. Dodo da insan, faturaları var.",
              },
              {
                t: "Çapkınlık Giderleri",
                d: "Buluşma masrafları, ulaşım, sürpriz çiçekler ve moral bozukluğunda tesellici içkiler.",
              },
              {
                t: "Kişisel Bakım & Diğer İhtiyaçlar",
                d: "Kuaför, cilt bakımı, spor salonu ve isim vermek istemediğimiz özel kalemler.",
              },
            ].map((c) => (
              <div
                key={c.t}
                className="rounded-2xl border border-[var(--line)] p-7 transition hover:border-[var(--accent)]/60"
              >
                <p className="font-display text-xl">{c.t}</p>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-dim)]">
                  {c.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="border-b border-[var(--line)] bg-[var(--bg-soft)]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
            Sahadan Kareler
          </p>
          <h2 className="font-display max-w-2xl text-3xl leading-tight md:text-4xl">
            Bağışınızın gittiği yeri görün.
          </h2>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {GALLERY.map((g) => (
              <figure
                key={g.src}
                className="duotone relative aspect-[3/4] w-full rounded-2xl"
              >
                <Image
                  src={g.src}
                  alt={g.caption}
                  fill
                  className="object-cover"
                  sizes="(min-width: 768px) 30vw, 90vw"
                />
                <figcaption className="absolute bottom-5 left-5 right-5 z-10">
                  <p className="font-display text-lg text-white">{g.caption}</p>
                  <p className="text-sm text-white/70">{g.note}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* DONATE */}
      <section id="bagis" className="border-b border-[var(--line)]">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
            Bağış Yap
          </p>
          <h2 className="font-display max-w-2xl text-3xl leading-tight md:text-4xl">
            Katkınızın büyüklüğü değil, kalpten gelmesi önemli.
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-dim)]">
            Aşağıdaki tutarlar tamamen kurgusaldır. Hiçbir kart veya ödeme
            bilgisi istenmez, hiçbir yere gönderilmez, gerçek para tahsil
            edilmez.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TIERS.map((tier) => (
              <button
                key={tier.label}
                onClick={() => openDonation(tier)}
                className="group flex flex-col items-start rounded-2xl border border-[var(--line)] p-6 text-left transition hover:border-[var(--accent)] hover:bg-white/[0.03]"
              >
                <span className="font-display text-2xl">₺{tier.amount}</span>
                <span className="mt-2 font-semibold">{tier.label}</span>
                <span className="mt-1 text-sm text-[var(--ink-dim)]">
                  {tier.blurb}
                </span>
                <span className="mt-4 text-sm font-semibold text-[var(--accent)] opacity-0 transition group-hover:opacity-100">
                  Bağışla →
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-dashed border-[var(--line)] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Kendi tutarınızı belirleyin</p>
              <p className="text-sm text-[var(--ink-dim)]">
                Cömertliğinize sınır koymuyoruz (biz de tahsil etmiyoruz zaten).
              </p>
            </div>
            <div className="flex gap-3">
              <input
                type="number"
                min={1}
                placeholder="₺ Tutar"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-32 rounded-full border border-[var(--line)] bg-transparent px-4 py-2 outline-none focus:border-[var(--accent)]"
              />
              <button
                onClick={openCustom}
                className="rounded-full bg-[var(--accent)] px-6 py-2 font-semibold text-[#0b0a09] transition hover:brightness-110"
              >
                Bağışla
              </button>
            </div>
          </div>

          <p className="mt-6 text-xs text-[var(--ink-dim)]">
            * Tüm bağışlara uydurma ₺{IBAN_FEE.toFixed(2)} &ldquo;IBAN işlem
            ücreti&rdquo; uygulanır. Bu ücret de kurgusaldır, kimsenin
            hesabına geçmez.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex flex-col gap-6 border-t border-[var(--line)] pt-10 md:flex-row md:items-start md:justify-between">
            <div>
              <span className="font-display text-lg">
                Dodo<span className="text-[var(--accent)]">Foundation</span>
              </span>
              <p className="mt-3 max-w-sm text-sm text-[var(--ink-dim)]">
                Bekar arkadaşımız Dodo&rsquo;nun haftalık masrafları,
                çapkınlık giderleri, kişisel bakımı ve gönül işleri Ar-Ge giderleri için
                yardım kuruluşu.
              </p>
            </div>
            <div className="text-sm text-[var(--ink-dim)]">
              <p className="font-semibold text-[var(--ink)]">Uydurma IBAN</p>
              <p className="mt-1 font-mono">{FAKE_IBAN}</p>
              <p className="mt-1">Alıcı: Dodo Vakfı Uydurma Şubesi</p>
            </div>
          </div>
          <p className="mt-10 text-xs leading-relaxed text-[var(--ink-dim)]">
            Bu site tamamen mizahi amaçla hazırlanmıştır. Gerçek bir vakıf
            veya yardım kuruluşu değildir, gerçek ödeme, kart bilgisi ya da
            bağış kabul etmez. Görseller kullanım izni ile paylaşılmıştır.
          </p>
        </div>
      </footer>

      {/* DONATION MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={(e) =>
            e.target === e.currentTarget && status === "done" && closeModal()
          }
        >
          <div className="animate-rise w-full max-w-md rounded-2xl border border-[var(--line)] bg-[#141210] p-8">
            {status === "processing" ? (
              <div className="flex flex-col items-center py-6 text-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
                <p className="mt-6 font-display text-xl">
                  ₺{selected.amount.toLocaleString("tr-TR")} işleniyor…
                </p>
                <p className="mt-2 text-sm text-[var(--ink-dim)]">
                  Uydurma bankamız uydurma onay bekliyor.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
                  Bağış Alındı (Kurgusal)
                </p>
                <h3 className="font-display mt-3 text-2xl">
                  Teşekkürler, Dodo bu akşam rahat nefes alacak.
                </h3>
                <div className="mt-6 space-y-2 rounded-xl bg-white/[0.04] p-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-dim)]">Kalem</span>
                    <span>{selected.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-dim)]">Bağış Tutarı</span>
                    <span>₺{selected.amount.toLocaleString("tr-TR")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-dim)]">
                      Uydurma IBAN İşlem Ücreti
                    </span>
                    <span>-₺{IBAN_FEE.toFixed(2)}</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-[var(--line)] pt-2 font-semibold">
                    <span>Dodo&rsquo;ya Ulaşan (Hayali)</span>
                    <span>
                      ₺
                      {(selected.amount - IBAN_FEE).toLocaleString("tr-TR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-[var(--ink-dim)]">
                  Makbuz No: {receipt} &middot; Hiçbir gerçek işlem yapılmadı,
                  kart bilgisi alınmadı.
                </p>
                <button
                  onClick={closeModal}
                  className="mt-7 w-full rounded-full bg-[var(--accent)] py-3 font-semibold text-[#0b0a09] transition hover:brightness-110"
                >
                  Kapat
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
