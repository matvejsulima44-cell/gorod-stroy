"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const COMPANY = "ГОРОД СТРОЙ";
const CITY = "Санкт-Петербург";
const TAGLINE = "Косметический ремонт • Демонтаж • Потолки • Вывоз мусора";

const PHONE_DISPLAY = "+7 911 188-86-36";
const PHONE_TEL = "+79111888636";

// Куда писать
const TG_MANAGER_1 = "nobot8"; // при отправке заявки
const TG_MANAGER_2 = "MANAGER_STREET_STYLE"; // кнопка Менеджер 2

const WHATSAPP_NUMBER = "79111888636"; // без +
// VK: лучше открывать чат через vk.me (быстрее попадание в сообщения)
const VK_LINK = "https://vk.me/id329873544";

type ServiceKey =
  | "flooring"
  | "tile"
  | "finish"
  | "drywall"
  | "demo"
  | "ceilings"
  | "trash"
  | "multi";
type DemoVariant = "Демонтаж стен" | "Демонтаж квартиры" | "Демонтаж фундамента" | "";

const SERVICES: Array<{ key: ServiceKey; title: string; desc: string }> = [
  { key: "flooring", title: "Укладка пола", desc: "Ламинат, кварцвинил, паркет, линолеум" },
  { key: "tile", title: "Укладка плитки", desc: "Стены, пол, санузлы — аккуратно и ровно" },
  {
    key: "finish",
    title: "Отделочные работы",
    desc: "Обои, декоративная штукатурка, покраска, шпатлёвка",
  },
  { key: "drywall", title: "Монтаж гипсокартона", desc: "Стены, перегородки, потолки" },
  { key: "demo", title: "Демонтаж", desc: "Аккуратно снимаем, выносим, готовим объект" },
  { key: "ceilings", title: "Потолки", desc: "Грильято/Армстронг/натяжные — под задачу" },
  { key: "trash", title: "Вывоз мусора", desc: "Погрузка и вывоз, быстро освобождаем" },
  { key: "multi", title: "Нужно несколько", desc: "Смешанная задача — подберём решение" },
];

const WORK_GROUPS = [
  {
    title: "Потолки",
    items: [
      { file: "ceiling-1.jpg", alt: "Потолки — пример 1" },
      { file: "ceiling-2.jpg", alt: "Потолки — пример 2" },
      { file: "ceiling-3.jpg", alt: "Потолки — пример 3" },
    ],
  },
  {
    title: "Укладка ламината, кварцвинила, паркета и линолеума",
    items: [
      { file: "floor-1.jpg", alt: "Укладка пола — пример 1" },
      { file: "floor-2.jpg", alt: "Укладка пола — пример 2" },
      { file: "floor-3.jpg", alt: "Укладка пола — пример 3" },
    ],
  },
  {
    title: "Укладка плитки",
    items: [
      { file: "tile-1.jpg", alt: "Укладка плитки — пример 1" },
      { file: "tile-2.jpg", alt: "Укладка плитки — пример 2" },
      { file: "tile-3.jpg", alt: "Укладка плитки — пример 3" },
    ],
  },
  {
    title: "Профессиональный ремонт: поклейка обоев, декоративная штукатурка, покраска, шпатлёвка",
    items: [
      { file: "finish-1.jpg", alt: "Отделочные работы — пример 1" },
      { file: "finish-2.jpg", alt: "Отделочные работы — пример 2" },
      { file: "finish-3.jpg", alt: "Отделочные работы — пример 3" },
    ],
  },
  {
    title: "Профессиональный монтаж гипсокартона (гипрока): стены, перегородки, потолки",
    items: [
      { file: "drywall-1.jpg", alt: "Монтаж гипсокартона — пример 1" },
      { file: "drywall-2.jpg", alt: "Монтаж гипсокартона — пример 2" },
      { file: "drywall-3.jpg", alt: "Монтаж гипсокартона — пример 3" },
    ],
  },
] as const;

// Ориентиры (можешь менять)
const RATES: Record<Exclude<ServiceKey, "multi">, number> = {
  flooring: 1100,
  tile: 1600,
  finish: 950,
  drywall: 1200,
  demo: 650,
  ceilings: 1200,
  trash: 350,
};

function rub(n: number) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(n));
}

function serviceLabel(key: ServiceKey) {
  return SERVICES.find((x) => x.key === key)?.title ?? key;
}

function Stars5() {
  return (
    <span aria-label="5 звезд" title="5 звезд" style={{ display: "inline-flex", gap: 3 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          style={{
            fontSize: 14,
            lineHeight: 1,
            color: "rgba(214,177,90,1)",
            textShadow: "0 0 10px rgba(214,177,90,.18)",
          }}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function Page() {
  const tg1 = useMemo(() => `https://t.me/${TG_MANAGER_1}`, []);
  const tg2 = useMemo(() => `https://t.me/${TG_MANAGER_2}`, []);

  // burger
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const [service, setService] = useState<ServiceKey>("ceilings");
  const [area, setArea] = useState<number>(7);

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoVariant, setDemoVariant] = useState<DemoVariant>("");

  const [multiOpen, setMultiOpen] = useState(false);
  const [multiPick, setMultiPick] = useState({
    flooring: true,
    tile: false,
    finish: true,
    drywall: false,
    demo: false,
    ceilings: true,
    trash: false,
  });

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");

  const [toast, setToast] = useState<string>("");
  const [callName, setCallName] = useState("");
  const [callPhone, setCallPhone] = useState("");
  const [callTime, setCallTime] = useState("");

  const chosenMultiList = Object.entries(multiPick)
    .filter(([, v]) => v)
    .map(([k]) => serviceLabel(k as ServiceKey));

  const estimate = useMemo(() => {
    const safeArea = Number.isFinite(area) && area > 0 ? area : 0;

    if (service === "multi") {
      const keys = (Object.entries(multiPick)
        .filter(([, v]) => v)
        .map(([k]) => k) as Array<Exclude<ServiceKey, "multi">>);

      if (keys.length === 0) return null;

      const base = keys.reduce((sum, k) => sum + RATES[k] * safeArea, 0);
      const min = Math.max(4500, base * 0.8);
      const max = Math.max(8500, base * 1.25);
      return { min, max };
    }

    const base = (RATES[service] ?? 0) * safeArea;
    const min = Math.max(3500, base * 0.85);
    const max = Math.max(7500, base * 1.2);
    return { min, max };
  }, [area, service, multiPick]);

  function buildLeadText() {
    const lines: string[] = [];
    lines.push(`ЗАЯВКА — ${COMPANY} (${CITY})`);
    lines.push("");
    lines.push(`Имя: ${name || "—"}`);
    lines.push(`Телефон: ${phone || "—"}`);
    lines.push(`Площадь: ${area ? `${area} м²` : "—"}`);

    if (service === "demo") {
      lines.push(`Услуга: Демонтаж${demoVariant ? ` — ${demoVariant}` : ""}`);
    } else if (service === "multi") {
      lines.push("Услуга: Нужно несколько");
      lines.push(`Выбрано: ${chosenMultiList.length ? chosenMultiList.join(", ") : "ничего"}`);
    } else {
      lines.push(`Услуга: ${serviceLabel(service)}`);
    }

    lines.push(`Комментарий: ${comment || "—"}`);

    if (estimate) {
      lines.push(`Ориентир: ${rub(estimate.min)}–${rub(estimate.max)} ₽`);
    } else {
      lines.push("Ориентир: уточним после заявки");
    }

    lines.push("");
    lines.push("Можно ответить сюда.");

    return lines.join("\n");
  }

  function openTelegram() {
    const text = buildLeadText();
    const url = `https://t.me/${TG_MANAGER_1}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся Telegram с готовой заявкой. Нажми «Отправить» в чате.");
  }

  function openWhatsApp() {
    const text = buildLeadText();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся WhatsApp с готовым текстом. Нажми «Отправить».");
  }

  async function openVK() {
    const text = buildLeadText();
    try {
      await navigator.clipboard.writeText(text);
      setToast("Текст заявки скопирован. Сейчас откроется VK — вставь и отправь.");
    } catch {
      setToast("Открылся VK. Если текст не скопировался — напиши «Заявка» и мы уточним детали.");
    }
    window.open(VK_LINK, "_blank", "noopener,noreferrer");
  }

  function buildCallText() {
    const lines: string[] = [];
    lines.push(`ЗАЯВКА НА ЗВОНОК — ${COMPANY} (${CITY})`);
    lines.push("");
    lines.push(`Имя: ${callName || "—"}`);
    lines.push(`Телефон: ${callPhone || "—"}`);
    lines.push(`Когда позвонить: ${callTime || "—"}`);
    lines.push("");
    lines.push("Можно ответить сюда.");
    return lines.join("\n");
  }

  function openTelegramCall() {
    const text = buildCallText();
    const url = `https://t.me/${TG_MANAGER_1}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся Telegram с заявкой на звонок. Нажми «Отправить» в чате.");
  }

  function openWhatsAppCall() {
    const text = buildCallText();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся WhatsApp с заявкой на звонок. Нажми «Отправить».");
  }

  function onChooseService(k: ServiceKey) {
    if (k === "demo") {
      setService("demo");
      setDemoOpen(true);
      return;
    }
    if (k === "multi") {
      setService("multi");
      setMultiOpen(true);
      return;
    }
    setService(k);
    setDemoVariant("");
  }

  // FAQ / Reviews
  const faqs = [
    {
      q: "Сколько стоит и как вы считаете цену?",
      a: "Покажем ориентир на сайте, а точную сумму — после уточнения объёма и материалов. Смета фиксируется до начала работ.",
    },
    {
      q: "Вы работаете аккуратно? Что с мусором и пылью?",
      a: "Да. Накрываем зоны, защищаем поверхности, выносим и вывозим мусор. Сдаём объект чисто.",
    },
    {
      q: "Как быстро можете приехать?",
      a: "Часто — в день обращения или на ближайшую дату. Напиши/позвони — скажем точное окно по СПб.",
    },
    {
      q: "Даете ли вы гарантию?",
      a: "Гарантируем аккуратность выполнения и соблюдение оговорённых работ. Все условия фиксируем заранее.",
    },
    {
      q: "Можно ли сделать несколько услуг сразу?",
      a: "Да. Выбери «Нужно несколько» — отметь варианты, и мы соберём комплексную смету.",
    },
  ];

  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const reviews = [
    {
      name: "Алексей, СПб",
      text: "Демонтаж сделали аккуратно и быстро. Всё вынесли, после работ чисто. Смета без сюрпризов.",
    },
    {
      name: "Марина, СПб",
      text: "Потолки сделали ровно, красиво. Ребята пунктуальные, всё согласовали заранее.",
    },
    {
      name: "Игорь, СПб",
      text: "Косметический ремонт — чётко по срокам. Нормальная коммуникация, результатом доволен.",
    },
  ];

  return (
    <>
      {/* HEADER */}
      <header className="topbar" id="home">
        <div className="container">
          <div className="navV2">
            <div className="navRow">
              <div className="brand">
                <div className="logoBox" aria-label="Логотип">
                  <Image
                    src="/logo-shield.png"
                    alt="ГОРОД СТРОЙ"
                    width={84}
                    height={84}
                    className="logoImg"
                    priority
                    // главное: без пустых полей внутри — cover
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div>
                  <div className="brandTitle">{COMPANY}</div>
                  <div className="brandSub">{TAGLINE}</div>
                </div>
              </div>

              {/* DESKTOP */}
              <div className="navDesktop">
                <div className="navLinks">
                  <a className="navLink" href="#home">
                    Главная
                  </a>
                  <a className="navLink" href="#works">
                    Наши работы
                  </a>
                  <a className="navLink" href="#services">
                    Услуги
                  </a>
                  <a className="navLink" href="#about">
                    О компании
                  </a>
                  <a className="navLink" href="#reviews">
                    Отзывы
                  </a>
                  <a className="navLink" href="#faq">
                    Вопросы
                  </a>
                  <a className="navLink" href="#contacts">
                    Контакты
                  </a>
                </div>
              </div>

              <div className="actionsDesktop">
                <div className="actions">
                  <a className="btn btnGold" href="#callback">
                    Заказать звонок
                  </a>
                  <a className="btn" href="#calc">
                    Рассчитать стоимость
                  </a>
                  <a className="btn" href={tg1} target="_blank" rel="noreferrer">
                    Telegram
                  </a>
                  <a
                    className="btn"
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp
                  </a>
                  <a className="btn" href={`tel:${PHONE_TEL}`}>
                    Позвонить
                  </a>
                </div>
              </div>

              {/* BURGER */}
              <button
                type="button"
                className={`burger ${menuOpen ? "open" : ""}`}
                aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span />
                <span />
                <span />
              </button>
            </div>

            {/* MOBILE DROPDOWN */}
            <div className={`navDrop ${menuOpen ? "open" : ""}`}>
              <div className="navLinks">
                <a className="navLink" href="#home" onClick={closeMenu}>
                  Главная
                </a>
                <a className="navLink" href="#works" onClick={closeMenu}>
                  Наши работы
                </a>
                <a className="navLink" href="#services" onClick={closeMenu}>
                  Услуги
                </a>
                <a className="navLink" href="#about" onClick={closeMenu}>
                  О компании
                </a>
                <a className="navLink" href="#reviews" onClick={closeMenu}>
                  Отзывы
                </a>
                <a className="navLink" href="#faq" onClick={closeMenu}>
                  Вопросы
                </a>
                <a className="navLink" href="#contacts" onClick={closeMenu}>
                  Контакты
                </a>
              </div>

              <div className="actions">
                <a className="btn btnGold" href="#callback" onClick={closeMenu}>
                  Заказать звонок
                </a>
                <a className="btn" href="#calc" onClick={closeMenu}>
                  Рассчитать стоимость
                </a>
                <a className="btn" href={tg1} target="_blank" rel="noreferrer">
                  Telegram
                </a>
                <a
                  className="btn"
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
                <a className="btn" href={`tel:${PHONE_TEL}`}>
                  Позвонить
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="container hero">
          <div className="card heroCard">
            <div className="kicker">РАБОТАЕМ ПО САНКТ-ПЕТЕРБУРГУ</div>

            <div className="heroQuickLinks">
              <a
                className="quickBtn quickBtnGold"
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
              <a className="quickBtn" href={VK_LINK} target="_blank" rel="noreferrer">
                VK
              </a>
            </div>

            <div className="heroTitle">
              Делаем ремонт и потолки <span>аккуратно и в срок.</span>
            </div>
            <div className="heroSub">
              {COMPANY} — косметический ремонт, демонтаж, потолки и вывоз мусора. Прозрачная смета,
              нормальные сроки, чистота после работ.
            </div>

            <div className="heroBtns">
              <a className="btn btnGold" href="#calc">
                Рассчитать стоимость
              </a>
              <a className="btn" href={`tel:${PHONE_TEL}`}>
                Позвонить: {PHONE_DISPLAY}
              </a>
              <a className="btn" href={tg1} target="_blank" rel="noreferrer">
                Telegram (Менеджер 1)
              </a>
            </div>

            {/* WHY — дорого/богато */}
            <div className="whyLux" id="about">
              <div className="whyTop">
                <div className="whyTitle">Почему выбирают нас</div>
                <div className="whyPill">Смета • Аккуратность • Сроки</div>
              </div>

              <div className="whyGridLux">
                <div className="whyItemLux">
                  <div className="whyNum">01</div>
                  <div>
                    <div className="whyHead">Без скрытых доплат</div>
                    <div className="whyText">Согласуем объём и цену заранее — без сюрпризов.</div>
                  </div>
                </div>

                <div className="whyItemLux">
                  <div className="whyNum">02</div>
                  <div>
                    <div className="whyHead">Чистота после работ</div>
                    <div className="whyText">Сдаём объект аккуратно: мусор и пыль — под контролем.</div>
                  </div>
                </div>

                <div className="whyItemLux">
                  <div className="whyNum">03</div>
                  <div>
                    <div className="whyHead">Быстрая связь</div>
                    <div className="whyText">Телефон, Telegram, WhatsApp, VK — как удобно клиенту.</div>
                  </div>
                </div>

                <div className="whyItemLux">
                  <div className="whyNum">04</div>
                  <div>
                    <div className="whyHead">Дисциплина и порядок</div>
                    <div className="whyText">Сроки и качество — это наша репутация.</div>
                  </div>
                </div>
              </div>

              <div className="luxStats">
                <div className="luxStat">
                  <div className="luxStatTop">Выезд</div>
                  <div className="luxStatBig">в день обращения</div>
                </div>
                <div className="luxStat">
                  <div className="luxStatTop">Смета</div>
                  <div className="luxStatBig">до начала работ</div>
                </div>
                <div className="luxStat">
                  <div className="luxStatTop">Сдача</div>
                  <div className="luxStatBig">объект чистый</div>
                </div>
              </div>
            </div>

            <div className="stepsBlock">
              <div className="whyTop">
                <div className="whyTitle">Как мы работаем</div>
                <div className="whyPill">Этапы</div>
              </div>

              <div className="stepsGrid">
                {["Заявка", "Замер/консультация", "Смета", "Работа", "Приёмка"].map((step, index) => (
                  <div key={step} className="stepCard">
                    <div className="stepNum">{String(index + 1).padStart(2, "0")}</div>
                    <div className="stepText">{step}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="badgeRow">
              <div className="badge">Выезд в день обращения</div>
              <div className="badge">Смета до начала работ</div>
              <div className="badge">Гарантия аккуратности</div>
            </div>

            <div className="noticeLine">
              Телефон: <b>{PHONE_DISPLAY}</b> • Город: <b>{CITY}</b>
            </div>
          </div>

          {/* УСЛУГИ справа (ровно, как раньше) */}
          <div className="card" id="services">
            <div className="kicker">УСЛУГИ</div>

            <div className="serviceStack">
              {SERVICES.filter((s) => s.key !== "multi").map((s) => (
                <div key={s.key} className="serviceCard">
                  <div className="serviceTop">
                    <div className="serviceName">{s.title}</div>
                    <div className="serviceMeta">СПб</div>
                  </div>
                  <div className="serviceDesc muted">{s.desc}</div>
                  <div className="serviceBtns">
                    <a className="btnSm btnGoldSm" href="#calc">
                      Рассчитать
                    </a>
                    <a className="btnSm" href={`tel:${PHONE_TEL}`}>
                      Позвонить
                    </a>
                    <a className="btnSm" href={tg1} target="_blank" rel="noreferrer">
                      Менеджер 1
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WORKS — фото маленькие и НЕ кликаются */}
        <section className="container section" id="works">
          <div className="kicker">НАШИ РАБОТЫ</div>
          <h2>Примеры работ</h2>

          {WORK_GROUPS.map((group) => (
            <div key={group.title} style={{ marginTop: 14 }}>
              <h3 style={{ margin: "6px 0 10px" }}>{group.title}</h3>
              <div className="worksGrid">
                {group.items.map((item, index) => {
                  const src = `/works/${item.file}`;
                  return (
                    <div key={src} className="workItem" aria-label={item.alt}>
                      <Image
                        src={src}
                        alt={item.alt}
                        width={900}
                        height={600}
                        className="workImg"
                        priority={index === 0}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* REVIEWS */}
        <section className="container section" id="reviews">
          <div className="kicker">ОТЗЫВЫ</div>
          <h2>Клиенты о нас</h2>
          <p className="muted">Ниже — примеры отзывов (позже добавим скриншоты/ссылки).</p>

          <div className="grid3" style={{ marginTop: 12 }}>
            {reviews.map((r) => (
              <div key={r.name} className="card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <b>{r.name}</b>
                  <Stars5 />
                </div>
                <div className="muted" style={{ marginTop: 8, lineHeight: 1.55 }}>
                  {r.text}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CALC */}
        <section className="container section" id="calc">
          <div className="kicker">РАСЧЁТ</div>
          <h2>Рассчитать стоимость</h2>
          <p className="muted">
            Выберите услугу кнопкой, укажите площадь — увидите ориентир.{" "}
            Кнопка «Отправить заявку» откроет Telegram на <b>@{TG_MANAGER_1}</b> с готовым текстом.
          </p>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="label">Что нужно</div>

            {/* красивые кнопки услуг */}
            <div className="pillGrid">
              {SERVICES.map((s) => {
                const active = service === s.key;
                const subtitle =
                  s.key === "demo" && demoVariant
                    ? `Выбрано: ${demoVariant}`
                    : s.key === "multi" && chosenMultiList.length
                      ? `Выбрано: ${chosenMultiList.join(", ")}`
                      : s.desc;

                return (
                  <button
                    key={s.key}
                    type="button"
                    className={`pill ${active ? "active" : ""}`}
                    onClick={() => onChooseService(s.key)}
                  >
                    <div className="pillTitle">{s.title}</div>
                    <div className="pillDesc">{subtitle}</div>
                  </button>
                );
              })}
            </div>

            {/* поля */}
            <div className="grid2" style={{ marginTop: 12 }}>
              <div className="field">
                <div className="label">Площадь (м²)</div>
                <input
                  className="input"
                  type="number"
                  min={1}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                />
              </div>

              <div className="field">
                <div className="label">Телефон</div>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 ___ ___-__-__"
                  required
                />
              </div>
            </div>

            <div className="grid2" style={{ marginTop: 10 }}>
              <div className="field">
                <div className="label">Имя</div>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как к вам обращаться"
                  required
                />
              </div>

              <div className="field">
                <div className="label">Комментарий</div>
                <input
                  className="input"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Что нужно сделать, объём, сроки"
                />
              </div>
            </div>

            <div className="estimateInline">
              <div className="estimateLabel">Ориентир:</div>
              <div className="estimateValue">
                {estimate ? `${rub(estimate.min)}–${rub(estimate.max)} ₽` : "Выберите услугу — покажем ориентир"}
              </div>
            </div>

            {/* кнопки — сделано посвободнее */}
            <div className="calcActions">
              <button className="btn btnGold" type="button" onClick={openTelegram}>
                Отправить в Telegram (Менеджер 1)
              </button>
              <button className="btn" type="button" onClick={openWhatsApp}>
                Отправить в WhatsApp
              </button>
              <button className="btn" type="button" onClick={openVK}>
                Открыть VK
              </button>
              <a className="btn" href={`tel:${PHONE_TEL}`}>
                Позвонить
              </a>
              <a className="btn" href={tg2} target="_blank" rel="noreferrer">
                Менеджер 2
              </a>
            </div>

            {toast && <div className="notice ok">{toast}</div>}
          </div>

          <div className="card" style={{ marginTop: 12 }} id="callback">
            <div className="kicker">ЗАЯВКА НА ЗВОНОК</div>
            <h2 style={{ marginTop: 8 }}>Перезвоните мне</h2>
            <p className="muted">Оставь имя и телефон — отправим заявку в Telegram или WhatsApp.</p>

            <div className="grid2" style={{ marginTop: 12 }}>
              <div className="field">
                <div className="label">Имя</div>
                <input
                  className="input"
                  value={callName}
                  onChange={(e) => setCallName(e.target.value)}
                  placeholder="Как к вам обращаться"
                />
              </div>

              <div className="field">
                <div className="label">Телефон</div>
                <input
                  className="input"
                  value={callPhone}
                  onChange={(e) => setCallPhone(e.target.value)}
                  placeholder="+7 ___ ___-__-__"
                  required
                />
              </div>
            </div>

            <div className="field" style={{ marginTop: 10 }}>
              <div className="label">Когда удобно позвонить</div>
              <input
                className="input"
                value={callTime}
                onChange={(e) => setCallTime(e.target.value)}
                placeholder="Например: сегодня после 18:00"
              />
            </div>

            <div className="calcActions" style={{ marginTop: 14 }}>
              <button className="btn btnGold" type="button" onClick={openTelegramCall}>
                Отправить в Telegram
              </button>
              <button className="btn" type="button" onClick={openWhatsAppCall}>
                Отправить в WhatsApp
              </button>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="container section" id="faq">
          <div className="kicker">ЧАСТЫЕ ВОПРОСЫ</div>
          <h2>Отвечаем заранее</h2>
          <p className="muted">Нажми на вопрос — откроется ответ.</p>

          <div className="faqList">
            {faqs.map((f, idx) => {
              const open = faqOpen === idx;
              return (
                <div key={f.q} className={`faqItem ${open ? "open" : ""}`}>
                  <button
                    className="faqQ"
                    onClick={() => setFaqOpen(open ? null : idx)}
                    type="button"
                  >
                    <span>{f.q}</span>
                    <span className="faqPlus">{open ? "−" : "+"}</span>
                  </button>
                  <div className="faqA" style={{ display: open ? "block" : "none" }}>
                    {f.a}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* CONTACTS */}
        <section className="container section" id="contacts">
          <div className="kicker">КОНТАКТЫ</div>
          <h2>Связаться</h2>

          <div className="grid3" style={{ marginTop: 12 }}>
            <div className="card">
              <b>Телефон</b>
              <div className="muted" style={{ marginTop: 6 }}>
                {PHONE_DISPLAY}
              </div>
              <div style={{ marginTop: 12 }}>
                <a className="btn btnGold btnWide" href={`tel:${PHONE_TEL}`}>
                  Позвонить
                </a>
              </div>
            </div>

            <div className="card">
              <b>Мессенджеры</b>
              <div className="muted" style={{ marginTop: 6 }}>
                Telegram / WhatsApp
              </div>
              <div className="contactBtns">
                <a className="btn" href={tg1} target="_blank" rel="noreferrer">
                  Telegram (Менеджер 1)
                </a>
                <a className="btn" href={tg2} target="_blank" rel="noreferrer">
                  Telegram (Менеджер 2)
                </a>
                <a
                  className="btn"
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="card">
              <b>VK</b>
              <div className="muted" style={{ marginTop: 6 }}>
                Можно написать в VK
              </div>
              <div style={{ marginTop: 12 }}>
                <a className="btn btnWide" href={VK_LINK} target="_blank" rel="noreferrer">
                  Открыть VK
                </a>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="container">
            © {new Date().getFullYear()} {COMPANY} • {CITY}
          </div>
        </footer>

        {/* MODAL — Демонтаж варианты */}
        {demoOpen && (
          <div className="modalOverlay" role="dialog" aria-modal="true">
            <div className="modal">
              <div className="modalTop">
                <div>
                  <div className="modalTitle">Выберите тип демонтажа</div>
                  <div className="muted">Чтобы точнее посчитать ориентир.</div>
                </div>
                <button className="iconBtn" onClick={() => setDemoOpen(false)} aria-label="Закрыть">
                  ✕
                </button>
              </div>

              <div className="modalGrid">
                {(["Демонтаж стен", "Демонтаж квартиры", "Демонтаж фундамента"] as const).map(
                  (v) => (
                    <button
                      key={v}
                      type="button"
                      className={`modalPick ${demoVariant === v ? "active" : ""}`}
                      onClick={() => setDemoVariant(v)}
                    >
                      <div className="modalPickTitle">{v}</div>
                      <div className="modalPickDesc">Уточним объём и быстро дадим смету</div>
                    </button>
                  )
                )}
              </div>

              <div className="modalBottom">
                <div className="muted">
                  Выбрано: <b>{demoVariant || "не выбрано"}</b>
                </div>
                <button className="btn btnGold" onClick={() => setDemoOpen(false)}>
                  Готово
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL — Несколько услуг */}
        {multiOpen && (
          <div className="modalOverlay" role="dialog" aria-modal="true">
            <div className="modal">
              <div className="modalTop">
                <div>
                  <div className="modalTitle">Выберите несколько услуг</div>
                  <div className="muted">Это поможет собрать смету точнее.</div>
                </div>
                <button className="iconBtn" onClick={() => setMultiOpen(false)} aria-label="Закрыть">
                  ✕
                </button>
              </div>

              <div className="modalGrid">
                {(["flooring", "tile", "finish", "drywall", "demo", "ceilings", "trash"] as const).map(
                  (k) => (
                    <label key={k} className="checkCard">
                      <input
                        type="checkbox"
                        checked={multiPick[k]}
                        onChange={(e) => setMultiPick({ ...multiPick, [k]: e.target.checked })}
                      />
                      <div>
                        <div className="checkTitle">{serviceLabel(k)}</div>
                        <div className="checkDesc">{SERVICES.find((s) => s.key === k)?.desc}</div>
                      </div>
                    </label>
                  )
                )}
              </div>

              <div className="modalBottom">
                <div className="muted">
                  Выбрано:{" "}
                  <b>{chosenMultiList.length ? chosenMultiList.join(", ") : "ничего"}</b>
                </div>
                <button className="btn btnGold" onClick={() => setMultiOpen(false)}>
                  Готово
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
