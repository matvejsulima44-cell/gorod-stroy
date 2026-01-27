"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

const COMPANY = "ГОРОД СТРОЙ";
const TAGLINE = "Косметический ремонт • Демонтаж • Потолки • Вывоз мусора";

// ⚠️ ЗАМЕНИ на свои реальные ссылки/номера
const PHONE_DISPLAY = "+7 911 188-86-36";
const PHONE_TEL = "+79111888636"; // только цифры и +
const TG_MANAGER_1 = "https://t.me/username_or_link"; // ссылка на менеджера 1
const TG_MANAGER_2 = "https://t.me/username_or_link2"; // если нужно
const WHATSAPP_NUMBER = "79111888636"; // только цифры
const VK_LINK = "https://vk.com/your_vk"; // ссылка на VK

type Service = {
  id: string;
  title: string;
  desc: string;
  baseMin: number; // примерная базовая цена за м2
  baseMax: number; // примерная базовая цена за м2
  worksImages: string[];
};

const SERVICES: Service[] = [
  {
    id: "cosmetic",
    title: "Косметический ремонт",
    desc: "Стены/потолки, покраска, мелкие работы",
    baseMin: 1500,
    baseMax: 3500,
    worksImages: ["works/finish-1.jpg", "works/finish-2.jpg", "works/finish-3.jpg"],
  },
  {
    id: "dismantling",
    title: "Демонтаж",
    desc: "Аккуратно снимаем, выносим, готовим объект",
    baseMin: 600,
    baseMax: 1600,
    worksImages: ["works/drywall-1.jpg", "works/drywall-3.jpg"],
  },
  {
    id: "ceilings",
    title: "Потолки",
    desc: "Грильято/Армстронг/натяжные — под задачу",
    baseMin: 1200,
    baseMax: 3200,
    worksImages: [
      "works/ceiling-1.jpg",
      "works/ceiling-2.jpg",
      "works/ceiling-3.jpg",
      "works/ceiling-4.jpg",
      "works/ceiling-5.jpg",
      "works/ceiling-6.jpg",
      "works/ceiling-7.jpg",
    ],
  },
  {
    id: "trash",
    title: "Вывоз мусора",
    desc: "Погрузка и вывоз, быстро освобождаем",
    baseMin: 2000,
    baseMax: 9000,
    worksImages: ["works/drywall-2.jpg"],
  },
  {
    id: "drywall",
    title: "Монтаж гипсокартона",
    desc: "Стены, перегородки, потолки",
    baseMin: 1400,
    baseMax: 3600,
    worksImages: ["works/drywall-1.jpg", "works/drywall-2.jpg", "works/drywall-3.jpg"],
  },
  {
    id: "tiles",
    title: "Укладка плитки",
    desc: "Стены, пол, санузлы — аккуратно и ровно",
    baseMin: 2200,
    baseMax: 5200,
    worksImages: ["works/tile-1.jpg", "works/tile-2.jpg", "works/tile-3.jpg"],
  },
  {
    id: "floors",
    title: "Полы",
    desc: "Ламинат/кварц-винил/подготовка основания",
    baseMin: 900,
    baseMax: 2600,
    worksImages: ["works/floor-1.jpg", "works/floor-2.jpg", "works/floor-3.jpg"],
  },
];

function encode(s: string) {
  return encodeURIComponent(s);
}

function openTelegram(tgLink: string, text: string) {
  // универсально: если tgLink на менеджера — открываем его, а текст копируем в start параметр нельзя
  // Поэтому делаем два варианта:
  // 1) Если tgLink вида https://t.me/username -> открываем чат
  // 2) Параллельно выводим alert с текстом для копирования (без ломания сайта)
  window.open(tgLink, "_blank", "noopener,noreferrer");
  navigator.clipboard?.writeText(text).catch(() => {});
  alert("Текст заявки скопирован. Вставь его в Telegram:\n\n" + text);
}

function openWhatsApp(phoneDigits: string, text: string) {
  const url = `https://wa.me/${phoneDigits}?text=${encode(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

function openVK(vkLink: string, text: string) {
  // VK не всегда принимает текст в ссылке, поэтому открываем VK и копируем текст
  window.open(vkLink, "_blank", "noopener,noreferrer");
  navigator.clipboard?.writeText(text).catch(() => {});
  alert("Текст заявки скопирован. Вставь его в VK:\n\n" + text);
}

function formatRub(n: number) {
  const v = Math.round(n);
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽";
}

export default function Page() {
  // ===== КАЛЬКУЛЯТОР =====
  const [area, setArea] = useState<number>(45);
  const [rooms, setRooms] = useState<number>(2);
  const [needTrash, setNeedTrash] = useState<boolean>(false);
  const [needMaterials, setNeedMaterials] = useState<boolean>(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(["cosmetic", "ceilings"]);

  // ===== ЗАЯВКА НА ЗВОНОК =====
  const [cbName, setCbName] = useState("");
  const [cbPhone, setCbPhone] = useState("");
  const [cbComment, setCbComment] = useState("");

  const selectedServices = useMemo(
    () => SERVICES.filter((s) => selectedIds.includes(s.id)),
    [selectedIds]
  );

  const estimate = useMemo(() => {
    // грубая оценка: суммируем среднюю цену услуг * площадь
    const avgPerM2 =
      selectedServices.reduce((sum, s) => sum + (s.baseMin + s.baseMax) / 2, 0) /
      Math.max(1, selectedServices.length);

    let base = avgPerM2 * area;

    // если выбрано несколько услуг — добавим коэффициент за комплексность
    if (selectedServices.length >= 2) base *= 1.08;
    if (selectedServices.length >= 3) base *= 1.12;

    // допы
    if (needTrash) base += 7000;
    if (needMaterials) base *= 1.12;

    // границы (вилка)
    const min =
      selectedServices.reduce((sum, s) => sum + s.baseMin, 0) / Math.max(1, selectedServices.length) * area * 0.9;
    const max =
      selectedServices.reduce((sum, s) => sum + s.baseMax, 0) / Math.max(1, selectedServices.length) * area * 1.15;

    return { min: Math.max(0, min), max: Math.max(0, max), base: Math.max(0, base) };
  }, [area, needMaterials, needTrash, selectedServices]);

  const calcText = useMemo(() => {
    const list = selectedServices.map((s) => s.title).join(", ");
    const extras = [
      needTrash ? "вывоз мусора: да" : "вывоз мусора: нет",
      needMaterials ? "материалы: нужны" : "материалы: не нужны",
    ].join(", ");

    return [
      `Здравствуйте! Нужен расчёт стоимости.`,
      ``,
      `Услуги: ${list || "не выбраны"}`,
      `Площадь: ${area} м²`,
      `Комнат: ${rooms}`,
      `Дополнительно: ${extras}`,
      ``,
      `Оценка: ${formatRub(estimate.min)} — ${formatRub(estimate.max)} (примерно)`,
      ``,
      `Мой телефон: ${PHONE_DISPLAY}`,
    ].join("\n");
  }, [selectedServices, area, rooms, needTrash, needMaterials, estimate]);

  const callbackText = useMemo(() => {
    return [
      `Здравствуйте! Перезвоните мне, пожалуйста.`,
      ``,
      `Имя: ${cbName || "—"}`,
      `Телефон: ${cbPhone || "—"}`,
      `Комментарий: ${cbComment || "—"}`,
      ``,
      `Удобно связаться: телефон / Telegram / WhatsApp / VK`,
    ].join("\n");
  }, [cbName, cbPhone, cbComment]);

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // ===== WORKS DATA (категории = SERVICES) =====
  const worksBlocks = useMemo(() => {
    return SERVICES.map((s) => ({
      title: s.title,
      subtitle: s.desc,
      images: s.worksImages,
    }));
  }, []);

  return (
    <div className="page">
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
            <nav className="navLinks" aria-label="Навигация">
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
              <a className="btn" href={TG_MANAGER_1} target="_blank" rel="noreferrer">Telegram</a>
              <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
            </div>

            {/* БУРГЕР: МОБИЛКА */}
            <input id="navToggle" className="navToggle" type="checkbox" />
            <label className="burger" htmlFor="navToggle" aria-label="Открыть меню">
              <span></span><span></span><span></span>
            </label>
          </div>

          {/* МОБИЛЬНОЕ МЕНЮ */}
          <div className="mobileMenu">
            <div className="mobileMenuInner">
              <div className="mobileMenuGrid">
                <a className="mLink" href="#home">Главная</a>
                <a className="mLink" href="#works">Наши работы</a>
                <a className="mLink" href="#services">Услуги</a>
                <a className="mLink" href="#about">О компании</a>
                <a className="mLink" href="#reviews">Отзывы</a>
                <a className="mLink" href="#faq">Вопросы</a>
                <a className="mLink" href="#contacts">Контакты</a>
              </div>

              <div className="mobileActions">
                <a className="btn btnGold" href="#callback">Заказать звонок</a>
                <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
                <a className="btn" href={TG_MANAGER_1} target="_blank" rel="noreferrer">Telegram</a>
                <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <a className="btn" href={VK_LINK} target="_blank" rel="noreferrer">VK</a>
                <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="container heroGrid">
          <div className="heroLeft">
            <div className="pill">РАБОТАЕМ ПО САНКТ-ПЕТЕРБУРГУ</div>
            <h1 className="h1">
              Делаем ремонт и потолки <span className="gold">аккуратно и в срок.</span>
            </h1>
            <p className="lead">
              {COMPANY} — косметический ремонт, демонтаж, потолки и вывоз мусора.
              Прозрачная смета, нормальные сроки, чистота после работ.
            </p>

            <div className="heroBtns">
              <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить: {PHONE_DISPLAY}</a>
              <a className="btn" href={TG_MANAGER_1} target="_blank" rel="noreferrer">Telegram (Менеджер 1)</a>
            </div>
          </div>

          <div className="heroRight card">
            <div className="cardTitle">Быстрые контакты</div>
            <div className="grid2">
              <button className="btn btnGold" onClick={() => openTelegram(TG_MANAGER_1, callbackText)}>
                Отправить в Telegram (Менеджер 1)
              </button>
              <button className="btn" onClick={() => openWhatsApp(WHATSAPP_NUMBER, callbackText)}>
                Отправить в WhatsApp
              </button>
              <button className="btn" onClick={() => openVK(VK_LINK, callbackText)}>
                Открыть VK
              </button>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              <button className="btn" onClick={() => openTelegram(TG_MANAGER_2, callbackText)}>
                Менеджер 2
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES (список услуг = как Наши работы) */}
      <section className="section" id="services">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Услуги</h2>
            <div className="muted">Полный список услуг — такой же, как в “Наши работы”.</div>
          </div>

          <div className="cardsGrid">
            {SERVICES.map((s) => (
              <div className="card serviceCard" key={s.id}>
                <div className="serviceTop">
                  <div>
                    <div className="cardTitle">{s.title}</div>
                    <div className="muted">{s.desc}</div>
                  </div>
                  <div className="chip">СПБ</div>
                </div>

                <div className="serviceBtns">
                  <a className="btn btnGold" href="#calc">Рассчитать</a>
                  <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
                  <a className="btn" href={TG_MANAGER_1} target="_blank" rel="noreferrer">Менеджер 1</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKS */}
      <section className="section" id="works">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Наши работы</h2>
            <div className="muted">Разделено по видам работ (как ты просил).</div>
          </div>

          {worksBlocks.map((b) => (
            <div className="workBlock" key={b.title}>
              <div className="workHead">
                <div>
                  <div className="workTitle">{b.title}</div>
                  <div className="muted">{b.subtitle}</div>
                </div>
                <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
              </div>

              <div className="gallery">
                {b.images.map((src) => (
                  <div className="photo" key={src}>
                    <Image src={`/${src}`} alt={b.title} fill className="photoImg" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CALC */}
      <section className="section" id="calc">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Рассчитать стоимость</h2>
            <div className="muted">
              Выбери услуги (можно несколько), укажи параметры — и отправь готовое сообщение в мессенджер.
            </div>
          </div>

          <div className="calcGrid">
            <div className="card calcCard">
              <div className="cardTitle">Параметры</div>

              <div className="formGrid">
                <label className="field">
                  <div className="fieldLabel">Площадь (м²)</div>
                  <input
                    className="input"
                    type="number"
                    value={area}
                    min={1}
                    onChange={(e) => setArea(Number(e.target.value))}
                  />
                </label>

                <label className="field">
                  <div className="fieldLabel">Комнат</div>
                  <input
                    className="input"
                    type="number"
                    value={rooms}
                    min={1}
                    onChange={(e) => setRooms(Number(e.target.value))}
                  />
                </label>

                <label className="check">
                  <input type="checkbox" checked={needTrash} onChange={(e) => setNeedTrash(e.target.checked)} />
                  <span>Нужен вывоз мусора</span>
                </label>

                <label className="check">
                  <input type="checkbox" checked={needMaterials} onChange={(e) => setNeedMaterials(e.target.checked)} />
                  <span>Нужны материалы</span>
                </label>
              </div>

              <div className="divider" />

              <div className="cardTitle">Услуги (как в “Наши работы”)</div>

              <div className="chips">
                {SERVICES.map((s) => {
                  const active = selectedIds.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      className={`chipBtn ${active ? "chipBtnActive" : ""}`}
                      onClick={() => toggleService(s.id)}
                      type="button"
                    >
                      <div className="chipBtnTitle">{s.title}</div>
                      <div className="chipBtnDesc">{s.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="selectedLine">
                <div className="muted">
                  {selectedServices.length > 1 ? "Нужно несколько" : "Нужно одно"}
                </div>
                <div className="selectedText">
                  Выбрано: {selectedServices.length ? selectedServices.map((s) => s.title).join(", ") : "—"}
                </div>
              </div>
            </div>

            <div className="card calcCard">
              <div className="cardTitle">Результат</div>

              <div className="resultBox">
                <div className="resultRow">
                  <div className="muted">Оценка:</div>
                  <div className="resultPrice">
                    {formatRub(estimate.min)} — {formatRub(estimate.max)}
                  </div>
                </div>
                <div className="muted small">
                  Это примерная вилка. Точную цену уточним после фото/замера.
                </div>
              </div>

              <div className="divider" />

              <div className="cardTitle">Готовое сообщение</div>
              <textarea className="textarea" value={calcText} readOnly />

              <div className="grid2">
                <button className="btn btnGold" onClick={() => openTelegram(TG_MANAGER_1, calcText)}>
                  Написать в Telegram
                </button>
                <button className="btn" onClick={() => openWhatsApp(WHATSAPP_NUMBER, calcText)}>
                  Написать в WhatsApp
                </button>
                <button className="btn" onClick={() => openVK(VK_LINK, calcText)}>
                  Написать в VK
                </button>
                <a className="btn" href={`tel:${PHONE_TEL}`}>
                  Позвонить
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CALLBACK */}
      <section className="section" id="callback">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Заявка на звонок</h2>
            <div className="muted">Заполни — и отправь готовое сообщение в мессенджер.</div>
          </div>

          <div className="calcGrid">
            <div className="card">
              <div className="cardTitle">Данные</div>

              <div className="formGrid">
                <label className="field">
                  <div className="fieldLabel">Имя</div>
                  <input className="input" value={cbName} onChange={(e) => setCbName(e.target.value)} />
                </label>

                <label className="field">
                  <div className="fieldLabel">Телефон</div>
                  <input className="input" value={cbPhone} onChange={(e) => setCbPhone(e.target.value)} />
                </label>

                <label className="field fieldFull">
                  <div className="fieldLabel">Комментарий</div>
                  <input className="input" value={cbComment} onChange={(e) => setCbComment(e.target.value)} />
                </label>
              </div>

              <div className="divider" />

              <div className="grid2">
                <button className="btn btnGold" onClick={() => openTelegram(TG_MANAGER_1, callbackText)}>
                  Отправить в Telegram (Менеджер 1)
                </button>
                <button className="btn" onClick={() => openWhatsApp(WHATSAPP_NUMBER, callbackText)}>
                  Отправить в WhatsApp
                </button>
                <button className="btn" onClick={() => openVK(VK_LINK, callbackText)}>
                  Отправить в VK
                </button>
                <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              </div>
            </div>

            <div className="card">
              <div className="cardTitle">Текст заявки</div>
              <textarea className="textarea" value={callbackText} readOnly />
              <div className="muted small">
                Для Telegram/VK текст копируется автоматически и показывается подсказкой.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT / REVIEWS / FAQ / CONTACTS (заглушки, можешь заменить своим контентом) */}
      <section className="section" id="about">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">О компании</h2>
            <div className="muted">
              Добавь сюда свой текст (я оставил блок, чтобы меню работало).
            </div>
          </div>
          <div className="card">
            <div className="muted">
              {COMPANY} — ремонтные работы в Санкт-Петербурге. Смета, сроки, аккуратность.
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Отзывы</h2>
            <div className="muted">Вставь отзывы сюда.</div>
          </div>
          <div className="card"><div className="muted">Отзывы будут здесь.</div></div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Вопросы</h2>
            <div className="muted">Частые вопросы и ответы.</div>
          </div>
          <div className="card"><div className="muted">FAQ будет здесь.</div></div>
        </div>
      </section>

      <section className="section" id="contacts">
        <div className="container">
          <div className="sectionHead">
            <h2 className="h2">Контакты</h2>
            <div className="muted">Телефон, мессенджеры, ссылки.</div>
          </div>

          <div className="cardsGrid">
            <div className="card">
              <div className="cardTitle">Телефон</div>
              <a className="btn" href={`tel:${PHONE_TEL}`}>{PHONE_DISPLAY}</a>
            </div>

            <div className="card">
              <div className="cardTitle">Telegram</div>
              <a className="btn" href={TG_MANAGER_1} target="_blank" rel="noreferrer">Открыть Telegram</a>
            </div>

            <div className="card">
              <div className="cardTitle">WhatsApp</div>
              <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">Открыть WhatsApp</a>
            </div>

            <div className="card">
              <div className="cardTitle">VK</div>
              <a className="btn" href={VK_LINK} target="_blank" rel="noreferrer">Открыть VK</a>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footerInner">
          <div className="muted">© {new Date().getFullYear()} {COMPANY}</div>
        </div>
      </footer>
    </div>
  );
}
