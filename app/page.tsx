"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

const COMPANY = "ГОРОД СТРОЙ";
const CITY = "Санкт-Петербург";
const TAGLINE = "Косметический ремонт • Демонтаж • Потолки • Вывоз мусора";

const PHONE_DISPLAY = "+7 911 188-86-36";
const PHONE_TEL = "+79111888636";

const TG_MANAGER_1 = "nobot8";
const TG_MANAGER_2 = "MANAGER_STREET_STYLE";

const WHATSAPP_NUMBER = "79111888636"; // без +
const VK_LINK = "https://vk.me/id329873544";

type ServiceKey = "repair" | "demo" | "ceilings" | "trash" | "multi";
type DemoVariant = "Демонтаж стен" | "Демонтаж квартиры" | "Демонтаж фундамента" | "";

const SERVICES: Array<{ key: ServiceKey; title: string; desc: string }> = [
  { key: "repair", title: "Косметический ремонт", desc: "Стены/потолки, покраска, мелкие работы" },
  { key: "demo", title: "Демонтаж", desc: "Аккуратно снимаем, выносим, готовим объект" },
  { key: "ceilings", title: "Потолки", desc: "Грильято/Армстронг/натяжные — под задачу" },
  { key: "trash", title: "Вывоз мусора", desc: "Погрузка и вывоз, быстро освобождаем" },
  { key: "multi", title: "Нужно несколько", desc: "Смешанная задача — подберём решение" },
];

const RATES: Record<Exclude<ServiceKey, "multi">, number> = {
  repair: 900,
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

export default function Page() {
  const tg1 = useMemo(() => `https://t.me/${TG_MANAGER_1}`, []);
  const tg2 = useMemo(() => `https://t.me/${TG_MANAGER_2}`, []);

  // MENU (бургер)
  const [menuOpen, setMenuOpen] = useState(false);

  // CALC
  const [service, setService] = useState<ServiceKey>("ceilings");
  const [area, setArea] = useState<number>(7);

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoVariant, setDemoVariant] = useState<DemoVariant>("");

  const [multiOpen, setMultiOpen] = useState(false);
  const [multiPick, setMultiPick] = useState({
    repair: true,
    demo: false,
    ceilings: true,
    trash: false,
  });

  // FORM (общие)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");

  // CALLBACK
  const [callbackWhen, setCallbackWhen] = useState("");

  const [toast, setToast] = useState<string>("");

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

  function buildCalcLeadText() {
    const lines: string[] = [];
    lines.push(`ЗАЯВКА — ${COMPANY} (${CITY})`);
    lines.push(``);
    lines.push(`Имя: ${name || "—"}`);
    lines.push(`Телефон: ${phone || "—"}`);
    lines.push(`Площадь: ${area ? `${area} м²` : "—"}`);

    if (service === "demo") {
      lines.push(`Услуга: Демонтаж${demoVariant ? ` — ${demoVariant}` : ""}`);
    } else if (service === "multi") {
      lines.push(`Услуга: Нужно несколько`);
      lines.push(`Выбрано: ${chosenMultiList.length ? chosenMultiList.join(", ") : "ничего"}`);
    } else {
      lines.push(`Услуга: ${serviceLabel(service)}`);
    }

    lines.push(`Комментарий: ${comment || "—"}`);

    if (estimate) lines.push(`Ориентир: ${rub(estimate.min)}–${rub(estimate.max)} ₽`);
    else lines.push(`Ориентир: уточним после заявки`);

    lines.push(``);
    lines.push(`Можно ответить сюда.`);
    return lines.join("\n");
  }

  function buildCallbackText() {
    const lines: string[] = [];
    lines.push(`ЗАЯВКА — Заказать звонок (${COMPANY}, ${CITY})`);
    lines.push(``);
    lines.push(`Имя: ${name || "—"}`);
    lines.push(`Телефон: ${phone || "—"}`);
    lines.push(`Когда удобно: ${callbackWhen || "—"}`);
    lines.push(`Комментарий: ${comment || "—"}`);
    lines.push(``);
    lines.push(`Перезвоните, пожалуйста.`);
    return lines.join("\n");
  }

  function openTelegram(manager: 1 | 2, text: string) {
    const login = manager === 1 ? TG_MANAGER_1 : TG_MANAGER_2;
    const url = `https://t.me/${login}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся чат — нажми «Отправить».");
  }

  function openWhatsApp(text: string) {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setToast("Открылся WhatsApp — нажми «Отправить».");
  }

  function openVK() {
    window.open(VK_LINK, "_blank", "noopener,noreferrer");
    setToast("Открылся VK — напиши нам, и мы уточним детали.");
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
          <div className="nav navV2">
            <div className="navRow">
              <div className="brand">
                <div className="logoBox">
                  <Image
                    src="/logo-shield.png"
                    alt="ГОРОД СТРОЙ"
                    width={72}
                    height={72}
                    className="logoImg"
                    priority
                  />
                </div>

                <div>
                  <div className="brandTitle">{COMPANY}</div>
                  <div className="brandSub">{TAGLINE}</div>
                </div>
              </div>

              {/* DESKTOP LINKS */}
              <div className="navLinks navDesktop">
                <a className="navLink" href="#home">Главная</a>
                <a className="navLink" href="#works">Наши работы</a>
                <a className="navLink" href="#services">Услуги</a>
                <a className="navLink" href="#about">О компании</a>
                <a className="navLink" href="#reviews">Отзывы</a>
                <a className="navLink" href="#faq">Вопросы</a>
                <a className="navLink" href="#contacts">Контакты</a>
              </div>

              {/* DESKTOP ACTIONS */}
              <div className="actions actionsDesktop">
                <a className="btn btnGold" href="#callback">Заказать звонок</a>
                <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
                <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram</a>
                <a
                  className="btn"
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp
                </a>
                <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              </div>

              {/* BURGER (MOBILE) */}
              <button
                type="button"
                className={`burger ${menuOpen ? "open" : ""}`}
                aria-label="Открыть меню"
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
                <a className="navLink" href="#home" onClick={() => setMenuOpen(false)}>Главная</a>
                <a className="navLink" href="#works" onClick={() => setMenuOpen(false)}>Наши работы</a>
                <a className="navLink" href="#services" onClick={() => setMenuOpen(false)}>Услуги</a>
                <a className="navLink" href="#about" onClick={() => setMenuOpen(false)}>О компании</a>
                <a className="navLink" href="#reviews" onClick={() => setMenuOpen(false)}>Отзывы</a>
                <a className="navLink" href="#faq" onClick={() => setMenuOpen(false)}>Вопросы</a>
                <a className="navLink" href="#contacts" onClick={() => setMenuOpen(false)}>Контакты</a>
              </div>

              <div className="actions">
                <a className="btn btnGold" href="#callback" onClick={() => setMenuOpen(false)}>Заказать звонок</a>
                <a className="btn btnGold" href="#calc" onClick={() => setMenuOpen(false)}>Рассчитать стоимость</a>
                <a className="btn" href={tg1} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>
                  Telegram
                </a>
                <a
                  className="btn"
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                >
                  WhatsApp
                </a>
                <a className="btn" href={`tel:${PHONE_TEL}`} onClick={() => setMenuOpen(false)}>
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
            <div className="kicker">РАБОТАЕМ ПО {CITY.toUpperCase()}</div>
            <div className="heroTitle">
              Делаем ремонт и потолки <span>аккуратно и в срок.</span>
            </div>
            <div className="heroSub">
              {COMPANY} — косметический ремонт, демонтаж, потолки и вывоз мусора. Прозрачная смета, нормальные сроки,
              чистота после работ.
            </div>

            <div className="heroBtns">
              <a className="btn btnGold" href="#calc">Рассчитать стоимость</a>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить: {PHONE_DISPLAY}</a>
              <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram (Менеджер 1)</a>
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

            <div className="badgeRow">
              <div className="badge">Выезд в день обращения</div>
              <div className="badge">Смета до начала работ</div>
              <div className="badge">Гарантия аккуратности</div>
            </div>

            <div className="noticeLine">
              Телефон: <b>{PHONE_DISPLAY}</b> • Город: <b>{CITY}</b>
            </div>
          </div>

          {/* SERVICES */}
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
                    <a className="btnSm btnGoldSm" href="#calc">Рассчитать</a>
                    <a className="btnSm" href={`tel:${PHONE_TEL}`}>Позвонить</a>
                    <a className="btnSm" href={tg1} target="_blank" rel="noreferrer">Менеджер 1</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WORKS */}
        <section className="container section" id="works">
          <div className="kicker">НАШИ РАБОТЫ</div>
          <h2>Фото работ</h2>
          <p className="muted">Небольшие фото в сетке. Клик отключён.</p>

          <div className="worksGrid">
            {[
              "ceiling-1.jpg",
              "ceiling-2.jpg",
              "ceiling-3.jpg",
              "ceiling-4.jpg",
              "ceiling-5.jpg",
              "ceiling-6.jpg",
              "ceiling-7.jpg",
              "drywall-1.jpg",
              "drywall-2.jpg",
              "drywall-3.jpg",
              "floor-1.jpg",
              "floor-2.jpg",
              "floor-3.jpg",
              "tile-1.jpg",
              "tile-2.jpg",
              "tile-3.jpg",
              "finish-1.jpg",
              "finish-2.jpg",
              "finish-3.jpg",
            ].map((file, i) => {
              const src = `/works/${file}`;
              return (
                <div key={src} className="workItem" aria-label={`Фото ${i + 1}`}>
                  <Image
                    src={src}
                    alt={`Работа ${i + 1}`}
                    width={900}
                    height={600}
                    className="workImg"
                    priority={i < 2}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* REVIEWS */}
        <section className="container section" id="reviews">
          <div className="kicker">ОТЗЫВЫ</div>
          <h2>Клиенты о нас</h2>
          <p className="muted">Ниже — примеры отзывов (позже добавим скриншоты/ссылки).</p>

          <div className="grid3" style={{ marginTop: 12 }}>
            {reviews.map((r) => (
              <div key={r.name} className="card">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <b>{r.name}</b>
                  <div style={{ fontWeight: 900, color: "rgba(255,255,255,.88)" }}>
                    <span style={{ color: "rgba(214,177,90,1)" }}>★</span> 5.0
                  </div>
                </div>
                <div className="muted" style={{ marginTop: 8, lineHeight: 1.55 }}>
                  {r.text}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CALLBACK */}
        <section className="container section" id="callback">
          <div className="kicker">ЗАКАЗАТЬ ЗВОНОК</div>
          <h2>Перезвоним и уточним детали</h2>
          <p className="muted">Заполни поля и нажми удобный способ связи — откроется приложение с готовым текстом.</p>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="grid2">
              <div className="field">
                <div className="label">Имя</div>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как к вам обращаться"
                />
              </div>

              <div className="field">
                <div className="label">Телефон</div>
                <input
                  className="input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 ___ ___-__-__"
                />
              </div>
            </div>

            <div className="grid2" style={{ marginTop: 10 }}>
              <div className="field">
                <div className="label">Когда удобно перезвонить</div>
                <input
                  className="input"
                  value={callbackWhen}
                  onChange={(e) => setCallbackWhen(e.target.value)}
                  placeholder="Например: сегодня после 18:00"
                />
              </div>

              <div className="field">
                <div className="label">Комментарий</div>
                <input
                  className="input"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Кратко: что нужно сделать"
                />
              </div>
            </div>

            <div className="calcActions">
              <button className="btn btnGold" type="button" onClick={() => openTelegram(1, buildCallbackText())}>
                Отправить в Telegram (Менеджер 1)
              </button>
              <button className="btn" type="button" onClick={() => openTelegram(2, buildCallbackText())}>
                Telegram (Менеджер 2)
              </button>
              <button className="btn" type="button" onClick={() => openWhatsApp(buildCallbackText())}>
                Отправить в WhatsApp
              </button>
              <button className="btn" type="button" onClick={openVK}>
                Открыть VK
              </button>
              <a className="btn" href={`tel:${PHONE_TEL}`}>
                Позвонить
              </a>
            </div>

            {toast && <div className="notice ok">{toast}</div>}
          </div>
        </section>

        {/* CALC */}
        <section className="container section" id="calc">
          <div className="kicker">РАСЧЁТ</div>
          <h2>Рассчитать стоимость</h2>
          <p className="muted">
            Выберите услугу, укажите площадь — увидите ориентир. Кнопки отправки откроют Telegram/WhatsApp/VK с готовым текстом.
          </p>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="label">Что нужно</div>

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

            <div className="calcActions">
              <button className="btn btnGold" type="button" onClick={() => openTelegram(1, buildCalcLeadText())}>
                Отправить в Telegram (Менеджер 1)
              </button>
              <button className="btn" type="button" onClick={() => openTelegram(2, buildCalcLeadText())}>
                Telegram (Менеджер 2)
              </button>
              <button className="btn" type="button" onClick={() => openWhatsApp(buildCalcLeadText())}>
                Отправить в WhatsApp
              </button>
              <button className="btn" type="button" onClick={openVK}>
                Открыть VK
              </button>
              <a className="btn" href={`tel:${PHONE_TEL}`}>Позвонить</a>
            </div>

            {toast && <div className="notice ok">{toast}</div>}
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
                  <button className="faqQ" onClick={() => setFaqOpen(open ? null : idx)} type="button">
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
              <div className="muted" style={{ marginTop: 6 }}>{PHONE_DISPLAY}</div>
              <div style={{ marginTop: 12 }}>
                <a className="btn btnGold btnWide" href={`tel:${PHONE_TEL}`}>Позвонить</a>
              </div>
            </div>

            <div className="card">
              <b>Мессенджеры</b>
              <div className="muted" style={{ marginTop: 6 }}>Telegram / WhatsApp</div>
              <div className="contactBtns">
                <a className="btn" href={tg1} target="_blank" rel="noreferrer">Telegram (Менеджер 1)</a>
                <a className="btn" href={tg2} target="_blank" rel="noreferrer">Telegram (Менеджер 2)</a>
                <a className="btn" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
            </div>

            <div className="card">
              <b>VK</b>
              <div className="muted" style={{ marginTop: 6 }}>Можно написать в VK</div>
              <div style={{ marginTop: 12 }}>
                <a className="btn btnWide" href={VK_LINK} target="_blank" rel="noreferrer">Открыть VK</a>
              </div>
            </div>
          </div>
        </section>

        <footer className="footer">
          <div className="container">© {new Date().getFullYear()} {COMPANY} • {CITY}</div>
        </footer>

        {/* MODAL — Демонтаж */}
        {demoOpen && (
          <div className="modalOverlay" role="dialog" aria-modal="true">
            <div className="modal">
              <div className="modalTop">
                <div>
                  <div className="modalTitle">Выберите тип демонтажа</div>
                  <div className="muted">Чтобы точнее посчитать ориентир.</div>
                </div>
                <button className="iconBtn" onClick={() => setDemoOpen(false)} aria-label="Закрыть">✕</button>
              </div>

              <div className="modalGrid">
                {(["Демонтаж стен", "Демонтаж квартиры", "Демонтаж фундамента"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`modalPick ${demoVariant === v ? "active" : ""}`}
                    onClick={() => setDemoVariant(v)}
                  >
                    <div className="modalPickTitle">{v}</div>
                    <div className="modalPickDesc">Уточним объём и быстро дадим смету</div>
                  </button>
                ))}
              </div>

              <div className="modalBottom">
                <div className="muted">Выбрано: <b>{demoVariant || "не выбрано"}</b></div>
                <button className="btn btnGold" onClick={() => setDemoOpen(false)}>Готово</button>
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
                <button className="iconBtn" onClick={() => setMultiOpen(false)} aria-label="Закрыть">✕</button>
              </div>

              <div className="modalGrid">
                {(["repair", "demo", "ceilings", "trash"] as const).map((k) => (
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
                ))}
              </div>

              <div className="modalBottom">
                <div className="muted">Выбрано: <b>{chosenMultiList.length ? chosenMultiList.join(", ") : "ничего"}</b></div>
                <button className="btn btnGold" onClick={() => setMultiOpen(false)}>Готово</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
