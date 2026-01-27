"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const COMPANY = "ГОРОД СТРОЙ";
const TAGLINE = "Косметический ремонт • Демонтаж • Потолки • Вывоз мусора";

const PHONE_DISPLAY = "+7 911 188-86-36";
const PHONE_TEL = "+79111888636";
const WHATSAPP_NUMBER = "79111888636";

// Вставь свои реальные ссылки:
const tg1 = "https://t.me/"; // Менеджер 1
const tg2 = "https://t.me/"; // Менеджер 2 (если нужен)
const vkLink = "https://vk.com/";

type ServiceKey =
  | "cosmetic"
  | "demolition"
  | "ceilings"
  | "trash"
  | "drywall"
  | "floors"
  | "tile"
  | "finish";

const SERVICES: {
  key: ServiceKey;
  title: string;
  desc: string;
  baseMin: number;
  baseMax: number;
  unit: string;
}[] = [
  {
    key: "cosmetic",
    title: "Косметический ремонт",
    desc: "Стены/потолки, покраска, мелкие работы",
    baseMin: 1600,
    baseMax: 2800,
    unit: "м²",
  },
  {
    key: "demolition",
    title: "Демонтаж",
    desc: "Аккуратно снимаем, выносим, готовим объект",
    baseMin: 300,
    baseMax: 900,
    unit: "м²",
  },
  {
    key: "ceilings",
    title: "Потолки",
    desc: "Грильято/Армстронг/натяжные — под задачу",
    baseMin: 1200,
    baseMax: 3500,
    unit: "м²",
  },
  {
    key: "trash",
    title: "Вывоз мусора",
    desc: "Погрузка и вывоз, быстро освобождаем",
    baseMin: 3000,
    baseMax: 12000,
    unit: "заказ",
  },
  // ДОБАВЛЕНО: такие же категории, как “Наши работы”
  {
    key: "drywall",
    title: "Монтаж гипсокартона",
    desc: "Стены, перегородки, потолки",
    baseMin: 900,
    baseMax: 2200,
    unit: "м²",
  },
  {
    key: "floors",
    title: "Полы",
    desc: "Ламинат/кварцвинил/выравнивание",
    baseMin: 700,
    baseMax: 1900,
    unit: "м²",
  },
  {
    key: "tile",
    title: "Укладка плитки",
    desc: "Стены, пол, санузлы — аккуратно и ровно",
    baseMin: 2200,
    baseMax: 5200,
    unit: "м²",
  },
  {
    key: "finish",
    title: "Отделочные работы",
    desc: "Обои, декоративная штукатурка, покраска, шпаклёвка",
    baseMin: 900,
    baseMax: 2600,
    unit: "м²",
  },
];

const WORKS = [
  {
    title: "Потолки",
    items: [
      "/works/ceiling-1.jpg",
      "/works/ceiling-2.jpg",
      "/works/ceiling-3.jpg",
      "/works/ceiling-4.jpg",
      "/works/ceiling-5.jpg",
      "/works/ceiling-6.jpg",
      "/works/ceiling-7.jpg",
    ],
  },
  {
    title: "Монтаж гипсокартона",
    items: ["/works/drywall-1.jpg", "/works/drywall-2.jpg", "/works/drywall-3.jpg"],
  },
  {
    title: "Плитка / санузлы",
    items: ["/works/tile-1.jpg", "/works/tile-2.jpg", "/works/tile-3.jpg"],
  },
  {
    title: "Полы",
    items: ["/works/floor-1.jpg", "/works/floor-2.jpg", "/works/floor-3.jpg"],
  },
  {
    title: "Финиш / отделка",
    items: ["/works/finish-1.jpg", "/works/finish-2.jpg", "/works/finish-3.jpg"],
  },
];

function encodeText(t: string) {
  return encodeURIComponent(t);
}

function openTelegram(text: string, link = tg1) {
  // если tg1 пустой — просто откроет телеграм без чата
  const url = link && link !== "https://t.me/" ? `${link}?text=${encodeText(text)}` : `https://t.me/share/url?text=${encodeText(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function openWhatsApp(text: string) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeText(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function openVK(text: string) {
  // Универсально: открываем VK, текст будет в буфере (клиент вставит сам)
  // Если у тебя есть конкретный чат/сообщество — скажи, сделаю прямую ссылку.
  window.open(vkLink, "_blank", "noopener,noreferrer");
  navigator.clipboard?.writeText(text).catch(() => {});
}

export default function Page() {
  const [mobileMenu, setMobileMenu] = useState(false);

  // калькулятор
  const [selected, setSelected] = useState<ServiceKey[]>(["cosmetic"]);
  const [area, setArea] = useState<number>(30); // м²
  const [comment, setComment] = useState("");

  // заявка на звонок
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");

  useEffect(() => {
    const onResize = () => {
      // при переходе на ПК закрываем бургер
      if (window.innerWidth >= 980) setMobileMenu(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const selectedServices = useMemo(() => {
    const map = new Map<ServiceKey, (typeof SERVICES)[number]>();
    SERVICES.forEach((s) => map.set(s.key, s));
    return selected.map((k) => map.get(k)).filter(Boolean) as (typeof SERVICES)[number][];
  }, [selected]);

  const estimate = useMemo(() => {
    // логика: считаем диапазон
    // Для "заказ" (вывоз мусора) не умножаем на площадь.
    let min = 0;
    let max = 0;

    selectedServices.forEach((s) => {
      const mult = s.unit === "заказ" ? 1 : Math.max(1, area || 1);
      min += s.baseMin * mult;
      max += s.baseMax * mult;
    });

    // округлим красиво
    const round = (n: number) => Math.round(n / 100) * 100;
    return { min: round(min), max: round(max) };
  }, [selectedServices, area]);

  const calcText = useMemo(() => {
    const list = selectedServices.map((s) => `• ${s.title}`).join("\n");
    const areaLine = `Площадь: ${area || 0} м²`;
    const priceLine = `Оценка: ${estimate.min.toLocaleString("ru-RU")} – ${estimate.max.toLocaleString("ru-RU")} ₽`;
    const c = comment.trim() ? `Комментарий: ${comment.trim()}` : "";
    return `Здравствуйте! Хочу расчет стоимости.\n\nУслуги:\n${list}\n\n${areaLine}\n${priceLine}\n${c}`.trim();
  }, [selectedServices, area, estimate, comment]);

  const callbackText = useMemo(() => {
    const n = cbName.trim() ? cbName.trim() : "—";
    const p = cbPhone.trim() ? cbPhone.trim() : "—";
    return `Заявка на звонок:\nИмя: ${n}\nТелефон: ${p}\n\nПерезвоните, пожалуйста.`;
  }, [cbName, cbPhone]);

  const toggleService = (k: ServiceKey) => {
    setSelected((prev) => {
      if (prev.includes(k)) {
        const next = prev.filter((x) => x !== k);
        return next.length ? next : prev; // не даем снять всё
      }
      return [...prev, k];
    });
  };

  return (
    <>
      {/* HEADER */}
      <header className="topbar" id="home">
        <div className="container">
          <div className="nav">
            {/* ЛЕВО: бренд */}
            <div className="brand">
              <div className="logoBox">
                <Image
                  src="/logo-shield.png"
                  alt="ГОРОД СТРОЙ"
                  width={56}
                  height={56}
                  className="logoImg"
                  priority
                />
              </div>

              <div className="brandText">
                <div className="brandTitle">{COMPANY}</div>
                <div className="brandSub">{TAGLINE}</div>
              </div>
            </div>

            {/* ЦЕНТР: меню (ПК) */}
            <nav className="navLinks">
              <a className="navLink" href="#home">Главная</a>
              <a className="navLink" href="#works">Наши работы</a>
              <a className="navLink" href="#services">Услуги</a>
              <a className="navLink" href="#about">О компании</a>
              <a className="navLink" href="#reviews">Отзывы</a>
              <a className="navLink" href="#faq">Вопросы</a>
              <a className="navLink" href="#contacts">Контакты</a>
            </nav>

            {/* ПРАВО: кнопки столбиком (ПК) */}
            <div className="actions">
              <a className="btn btnGold" href="#callback">Заказать звонок</a>
              <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
              <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram</a>
              <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
            </div>

            {/* БУРГЕР: только мобилка */}
            <button
              className="burger"
              type="button"
              aria-label="Открыть меню"
              onClick={() => setMobileMenu((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>

          {/* МОБИЛЬНОЕ МЕНЮ */}
          <div className={`mobileMenu ${mobileMenu ? "open" : ""}`}>
            <div className="mobileMenuInner">
              <div className="mobileMenuGrid">
                <a className="mLink" href="#home" onClick={() => setMobileMenu(false)}>Главная</a>
                <a className="mLink" href="#works" onClick={() => setMobileMenu(false)}>Наши работы</a>
                <a className="mLink" href="#services" onClick={() => setMobileMenu(false)}>Услуги</a>
                <a className="mLink" href="#about" onClick={() => setMobileMenu(false)}>О компании</a>
                <a className="mLink" href="#reviews" onClick={() => setMobileMenu(false)}>Отзывы</a>
                <a className="mLink" href="#faq" onClick={() => setMobileMenu(false)}>Вопросы</a>
                <a className="mLink" href="#contacts" onClick={() => setMobileMenu(false)}>Контакты</a>
              </div>

              <div className="mobileActions">
                <a className="btn btnGold" href="#callback" onClick={() => setMobileMenu(false)}>Заказать звонок</a>
                <a className="btn btnGold" href="#calc" onClick={() => setMobileMenu(false)}>Рассчитать стоимость</a>
                <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram</a>
                <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <a className="btn" href={vkLink} target="_blank" rel="noreferrer">VK</a>
                <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="hero">
          <div className="container">
            <div className="heroGrid">
              <div className="heroLeft">
                <h1 className="h1">
                  Делаем ремонт и работы <span className="gold">аккуратно и в срок.</span>
                </h1>
                <p className="lead">
                  {COMPANY} — косметический ремонт, демонтаж, потолки и вывоз мусора. Прозрачная смета, нормальные сроки, чистота после работ.
                </p>

                <div className="heroBtns">
                  <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
                  <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить: {PHONE_DISPLAY}</a>
                  <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram (Менеджер 1)</a>
                </div>
              </div>

              <div className="heroRight">
                <div className="infoCard">
                  <div className="infoTop">РАБОТАЕМ ПО САНКТ-ПЕТЕРБУРГУ</div>
                  <div className="infoBtns">
                    <a className="btn btnGold" href="#callback">Заказать звонок</a>
                    <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
                    <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram</a>
                    <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
                    <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
                    <a className="btn" href={vkLink} target="_blank" rel="noreferrer">VK</a>
                    <a className="btn" href={tg2} target="_blank" rel="noreferrer">Менеджер 2</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="whyCard">
              <div className="whyHead">Почему выбирают нас</div>
              <div className="whyGrid">
                <div className="whyItem"><span className="pill">01</span><div><div className="whyTitle">Без скрытых доплат</div><div className="whyText">Согласуем объём и цену заранее — без сюрпризов.</div></div></div>
                <div className="whyItem"><span className="pill">02</span><div><div className="whyTitle">Чистота после работ</div><div className="whyText">Сдаём объект аккуратно: мусор и пыль — под контролем.</div></div></div>
                <div className="whyItem"><span className="pill">03</span><div><div className="whyTitle">Быстрая связь</div><div className="whyText">Телефон, Telegram, WhatsApp, VK — как удобно клиенту.</div></div></div>
                <div className="whyItem"><span className="pill">04</span><div><div className="whyTitle">Дисциплина и порядок</div><div className="whyText">Сроки и качество — это наша репутация.</div></div></div>
              </div>
              <div className="chips">
                <span className="chip">Выезд в день обращения</span>
                <span className="chip">Смета до начала работ</span>
                <span className="chip">Сдача: объект чистый</span>
              </div>
              <div className="lineSmall">Телефон: {PHONE_DISPLAY} • Город: Санкт-Петербург</div>
            </div>
          </div>
        </section>

        {/* WORKS */}
        <section className="section" id="works">
          <div className="container">
            <div className="sectionTitle">Наши работы</div>

            {WORKS.map((block) => (
              <div key={block.title} className="worksBlock">
                <div className="worksTitle">{block.title}</div>
                <div className="gallery">
                  {block.items.map((src) => (
                    <div key={src} className="photo">
                      <Image src={src} alt={block.title} fill className="photoImg" sizes="(max-width: 768px) 100vw, 33vw" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SERVICES */}
        <section className="section" id="services">
          <div className="container">
            <div className="sectionTitle">Услуги</div>
            <div className="servicesGrid">
              {SERVICES.map((s) => (
                <div key={s.key} className="serviceCard">
                  <div className="serviceTitle">{s.title}</div>
                  <div className="serviceDesc">{s.desc}</div>
                  <div className="serviceMeta">Ориентир: {s.baseMin.toLocaleString("ru-RU")}–{s.baseMax.toLocaleString("ru-RU")} ₽ / {s.unit}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CALC */}
        <section className="section" id="calc">
          <div className="container">
            <div className="sectionTitle">Рассчитать стоимость</div>

            <div className="calcCard">
              <div className="calcTop">
                <div className="calcLabel">Нужно несколько</div>
                <div className="calcPicked">
                  <span className="calcPickedLabel">Выбрано:</span>{" "}
                  {selectedServices.map((s) => s.title).join(", ")}
                </div>
              </div>

              <div className="calcGrid">
                {SERVICES.map((s) => {
                  const active = selected.includes(s.key);
                  return (
                    <button
                      key={s.key}
                      className={`calcItem ${active ? "active" : ""}`}
                      type="button"
                      onClick={() => toggleService(s.key)}
                    >
                      <div className="calcItemTitle">{s.title}</div>
                      <div className="calcItemDesc">{s.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="calcInputs">
                <div className="field">
                  <div className="fieldLabel">Площадь (м²)</div>
                  <input
                    className="input"
                    type="number"
                    value={area}
                    onChange={(e) => setArea(Number(e.target.value))}
                    min={0}
                  />
                </div>
                <div className="field wide">
                  <div className="fieldLabel">Комментарий (необязательно)</div>
                  <input
                    className="input"
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Например: квартира, сколько комнат, срочность"
                  />
                </div>
              </div>

              <div className="calcResult">
                <div className="calcPrice">
                  Оценка: <span className="gold">{estimate.min.toLocaleString("ru-RU")} – {estimate.max.toLocaleString("ru-RU")} ₽</span>
                </div>
                <div className="calcBtns">
                  <button className="btn btnGold" type="button" onClick={() => openTelegram(calcText, tg1)}>
                    Написать в Telegram (Менеджер 1)
                  </button>
                  <button className="btn" type="button" onClick={() => openWhatsApp(calcText)}>
                    Отправить в WhatsApp
                  </button>
                  <button className="btn" type="button" onClick={() => openVK(calcText)}>
                    Открыть VK (текст скопирован)
                  </button>
                  <button className="btn" type="button" onClick={() => openTelegram(calcText, tg2)}>
                    Менеджер 2
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CALLBACK */}
        <section className="section" id="callback">
          <div className="container">
            <div className="sectionTitle">Заявка на звонок</div>

            <div className="cbCard">
              <div className="cbTitle">Перезвоните мне</div>
              <div className="cbText">
                Оставь имя и телефон — отправим заявку в Telegram или WhatsApp.
              </div>

              <div className="cbForm">
                <div className="field">
                  <div className="fieldLabel">Имя</div>
                  <input className="input" value={cbName} onChange={(e) => setCbName(e.target.value)} placeholder="Например: Матвей" />
                </div>
                <div className="field">
                  <div className="fieldLabel">Телефон</div>
                  <input className="input" value={cbPhone} onChange={(e) => setCbPhone(e.target.value)} placeholder="+7 ..." />
                </div>
              </div>

              <div className="cbBtns">
                <button className="btn btnGold" type="button" onClick={() => openTelegram(callbackText, tg1)}>
                  Отправить в Telegram (Менеджер 1)
                </button>
                <button className="btn" type="button" onClick={() => openWhatsApp(callbackText)}>
                  Отправить в WhatsApp
                </button>
                <button className="btn" type="button" onClick={() => openVK(callbackText)}>
                  Открыть VK (текст скопирован)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT / REVIEWS / FAQ / CONTACTS (заглушки, чтобы ссылки работали) */}
        <section className="section" id="about">
          <div className="container">
            <div className="sectionTitle">О компании</div>
            <div className="cardText">
              Коротко о подходе: смета заранее, аккуратность, сроки, чистота. (Если хочешь — напишу продающий текст).
            </div>
          </div>
        </section>

        <section className="section" id="reviews">
          <div className="container">
            <div className="sectionTitle">Отзывы</div>
            <div className="cardText">Добавим отзывы — скажи сколько и откуда (скрин/текст).</div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="container">
            <div className="sectionTitle">Вопросы</div>
            <div className="cardText">Добавим FAQ — скажи самые частые вопросы клиентов.</div>
          </div>
        </section>

        <section className="section" id="contacts">
          <div className="container">
            <div className="sectionTitle">Контакты</div>
            <div className="contactsGrid">
              <a className="contactBtn" href={`tel:${PHONE_TEL}`}>Позвонить: {PHONE_DISPLAY}</a>
              <a className="contactBtn" href={tg1} target="_blank" rel="noreferrer">Telegram</a>
              <a className="contactBtn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="contactBtn" href={vkLink} target="_blank" rel="noreferrer">VK</a>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="container">
            <div className="footerInner">
              <div>© {new Date().getFullYear()} {COMPANY}</div>
              <div className="muted">Санкт-Петербург • {PHONE_DISPLAY}</div>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
