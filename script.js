const $ = id => document.getElementById(id);

const BASE = new URL("./", document.baseURI);
const SOURCE = new URL("content.html", BASE);

const articles = new Map();
const subsectionLinks = new Map();
const menu = $("menu");
const navigation = $("navigation");
const album = $("album");
const reader = $("reader");
const readerBody = $("reader-body");

const categoryLabels = [
    "อุดฟันและทันตกรรมตกแต่ง",
    "ทันตกรรมเด็ก",
    "รักษาคลองรากฟัน",
    "ทันตกรรมประดิษฐ์",
    "รากฟันเทียม",
    "ศัลยกรรมช่องปากและโรคเหงือก",
    "ทันตกรรมจัดฟัน",
    "เอกซเรย์"
];

const priceEnglish = [
    [
        "Amalgam filling, one surface",
        "Tooth-coloured filling, one surface",
        "Home bleaching",
        "Cold light whitening",
        "Diastema closure"
    ],
    [
        "Primary tooth extraction",
        "Polishing and fluoride application",
        "Fissure sealant"
    ],
    [
        "Anterior root canal treatment",
        "Molar root canal treatment"
    ],
    [
        "Removable partial denture, metal framework",
        "Complete acrylic denture",
        "",
        "Non-precious metal crown",
        "Palladium-based crown",
        "Precious metal crown",
        "All-ceramic crown",
        "Resin veneer",
        "Porcelain veneer"
    ],
    [
        "Straumann dental implant",
        "Osstem dental implant"
    ],
    [
        "Extraction",
        "Impacted tooth surgery",
        "Scaling and polishing",
        "Air-Flow"
    ],
    [
        "Fixed metal braces",
        "Retainer",
        "Damon braces",
        "Invisalign clear aligners",
        "Crystal Smile clear aligners"
    ],
    [
        "Dental film",
        "Orthopantomogram",
        "Lateral cephalogram"
    ]
];

const specialtyLabels = [
    "ทันตกรรมทั่วไปและทันตกรรมตกแต่ง",
    "ทันตกรรมเด็ก",
    "รักษาคลองรากฟัน",
    "ทันตกรรมประดิษฐ์และรากฟันเทียม",
    "ศัลยกรรมช่องปากและรากเทียม",
    "ทันตกรรมปริทันต์",
    "ทันตกรรมจัดฟัน"
];

/**
 * Schedules are keyed by "Thai dentist name|English dentist name".
 * Each entry has localized days and time, plus optional localized weeks.
 * Example shape: { days: { th, en }, time: { th, en }, weeks?: { th, en } }
 * @type {Map<string, Array<{days: {th: string, en: string}, time: {th: string, en: string}, weeks?: {th: string, en: string}}>>}
 */
const dentistSchedules = new Map([
    ["ทพ.ธีระพงษ์ ประเสริฐทรัพย์|Teerapong Prasertsup", [{
        days: { th: "จันทร์, อังคาร, พุธ, เสาร์", en: "Monday, Tuesday, Wednesday, Saturday" },
        time: { th: "10.00 – 18.30 น.", en: "10:00 – 18:30" },
        weeks: {
            th: "สัปดาห์ที่ 1 และ 3 ของเดือน",
            en: "Weeks 1 and 3 of the month"
        }
    }]],
    ["ทพญ.พัณณกัลย์ รังษีวงศ์|Phannakan Rangsriwong", [{
        days: { th: "วันศุกร์", en: "Friday" },
        time: { th: "10.00 – 18.00 น.", en: "10:00 – 18:00" }
    }]],
    ["ทพญ.พิมพ์นิดา โภคินชัชนันท์|Pimnida Phokhinchatchanan", [{
        days: { th: "วันพุธ", en: "Wednesday" },
        time: { th: "10.00 – 18.30 น.", en: "10:00 – 18:30" }
    }]],
    ["ทพ. ศมน มโนสุนทร|Smon Manosoontorn", [{
        days: { th: "วันอาทิตย์", en: "Sunday" },
        time: { th: "10.00 – 18.00 น.", en: "10:00 – 18:00" }
    }]],
    ["ทพ.ศรัทธา จิระธรรมกิจกุล|Satta Jirathumkitkul", [{
        days: { th: "จันทร์, พฤหัสบดี", en: "Monday, Thursday" },
        time: { th: "10.00 – 19.30 น.", en: "10:00 – 19:30" }
    }]],
    ["ทพญ.สลิล ชำนาญเวช|Salil Chamnanvej", [{
        days: { th: "วันเสาร์", en: "Saturday" },
        time: { th: "10.00 – 19.30 น.", en: "10:00 – 19:30" }
    }]],
    ["ทพญ.อารีรัตน์ วงศ์วิทย์วิโชติ|Areerut Wongvitvichot", [{
        days: { th: "วันอังคาร", en: "Tuesday" },
        time: { th: "10.00 – 19.00 น.", en: "10:00 – 19:00" }
    }]],
    ["ทพญ.สุนิศา ชีรานนท์|Sunisa Cheeranont", [{
        days: { th: "เสาร์, อาทิตย์", en: "Saturday, Sunday" },
        time: { th: "10.00 – 19.30 น.", en: "10:00 – 19:30" }
    }]],
    ["ทพญ.ปราณี หงสกุล|Pranee Hongskul", [{
        days: { th: "อังคาร, เสาร์", en: "Tuesday, Saturday" },
        time: { th: "10.00 – 18.30 น.", en: "10:00 – 18:30" }
    }]],
    ["ทพ.ประพนธ์ นิพัทธสัจก์|Prapon Nipattasat", [
        {
            days: { th: "วันพฤหัสบดี", en: "Thursday" },
            time: { th: "13.00 – 19.30 น.", en: "13:00 – 19:30" }
        },
        {
            days: { th: "วันอาทิตย์", en: "Sunday" },
            time: { th: "13.00 – 19.30 น.", en: "13:00 – 19:30" }
        }
    ]],
    ["ทพ.ไพโรจน์ ศรีอรุณ|Pairoj Sriaroon", [{
        days: { th: "วันศุกร์", en: "Friday" },
        time: { th: "13.00 – 19.30 น.", en: "13:00 – 19:30" },
        weeks: {
            th: "สัปดาห์ที่ 1, 3 และ 5 ของเดือน",
            en: "Weeks 1, 3, and 5 of the month"
        }
    }]],
    ["ทพญ.ณัฎทินี อำพลพรรณ|Nattinee Amponpan", [{
        days: { th: "วันเสาร์", en: "Saturday" },
        time: { th: "10.00 – 12.00 น.", en: "10:00 – 12:00" },
        weeks: {
            th: "สัปดาห์ที่ 2 และ 4 ของเดือน",
            en: "Weeks 2 and 4 of the month"
        }
    }]],
    ["ทพญ.อนัญญา พรหมสุทธิ|Ananya Promsudthi", [{
        days: { th: "จันทร์, อังคาร", en: "Monday, Tuesday" },
        time: { th: "17.00 – 18.30 น.", en: "17:00 – 18:30" }
    }]],
    ["ทพ.เขมทัต สุขก้อน|Kemmatat Sookkorn", [
        {
            days: { th: "วันเสาร์", en: "Saturday" },
            time: { th: "10.00 – 16.30 น.", en: "10:00 – 16:30" },
            weeks: {
                th: "สัปดาห์ที่ 1 และ 2 ของเดือน",
                en: "Weeks 1 and 2 of the month"
            }
        },
        {
            days: { th: "วันอาทิตย์", en: "Sunday" },
            time: { th: "10.00 – 14.00 น.", en: "10:00 – 14:00" },
            weeks: {
                th: "สัปดาห์ที่ 1 ของเดือน",
                en: "Week 1 of the month"
            }
        }
    ]],
    ["ทพญ.ปณิชา วีระญาณนนท์|Panisha Verayannont", [
        {
            days: { th: "วันอังคาร", en: "Tuesday" },
            time: { th: "15.00 – 18.30 น.", en: "15:00 – 18:30" },
            weeks: {
                th: "สัปดาห์ที่ 3 ของเดือน",
                en: "Week 3 of the month"
            }
        },
        {
            days: { th: "วันพุธ", en: "Wednesday" },
            time: { th: "15.00 – 18.30 น.", en: "15:00 – 18:30" },
            weeks: {
                th: "สัปดาห์ที่ 3 ของเดือน",
                en: "Week 3 of the month"
            }
        }
    ]],
    ["ทพญ.ชวิศา ชินสมบูรณ์|Chawisa Chinsomboon", [{
        days: { th: "วันอาทิตย์", en: "Sunday" },
        time: { th: "10.00 – 18.00 น.", en: "10:00 – 18:00" }
    }]],
    ["ทพญ.ชนกวนัน เจษฎาไกรสร|Chanokwan Jetsadakraisorn", [{
        days: { th: "วันพฤหัสบดี", en: "Thursday" },
        time: { th: "17.00 – 19.30 น.", en: "17:00 – 19:30" },
        weeks: {
            th: "สัปดาห์ที่ 3 และ 4 ของเดือน",
            en: "Weeks 3 and 4 of the month"
        }
    }]]
]);

const aboutItems = [
    {
        id: "long-experience",
        icon: "clock",
        th: "Since 1992",
        en: "Since 1992",
        thai: "ศูนย์ทันตกรรม พีดีซี ก่อตั้งขึ้นในปี พ.ศ. 2535 โดยกลุ่มทันตแพทย์ที่มีประสบการณ์ด้านการรักษาและการบริหาร",
        english: "Founded in 1992 by dentists with experience in dental care and management."
    },
    {
        id: "high-quality",
        icon: "shield",
        th: "คุณภาพและความสะอาด",
        en: "Quality & Care",
        thai: "เราใส่ใจความสะอาดและความปลอดภัย ใช้เครื่องมือแบบใช้ครั้งเดียวหรือผ่านระบบทำให้ปราศจากเชื้อตามมาตรฐานสากล พร้อมพัฒนาการรักษาและบริการอย่างต่อเนื่อง",
        english: "We provide care in a clean, safe environment, using single-use instruments or modern sterilization systems that meet international standards. We continually improve our treatments and services."
    },
    {
        id: "expertise",
        icon: "users",
        th: "ทีมทันตแพทย์เฉพาะทาง",
        en: "Our Dental Team",
        thai: "ดูแลโดยทันตแพทย์เฉพาะทางและทีมงานที่มีประสบการณ์ พร้อมพัฒนาความรู้อย่างต่อเนื่อง และใส่ใจทุกคนเสมือนคนในครอบครัว",
        english: "Our specialists, experienced dentists and trained staff are committed to continuous development and caring for every patient like family."
    },
    {
        id: "convenience",
        icon: "pin",
        th: "เดินทางสะดวก",
        en: "Convenient Location",
        thai: "ตั้งอยู่ตรงข้ามเดอะมอลล์ งามวงศ์วาน เดินทางและจอดรถได้สะดวก เปิดให้บริการทุกวัน รวมถึงวันหยุดนักขัตฤกษ์",
        english: "Located across from The Mall Ngamwongwan, with convenient access and parking. Open daily, including public holidays."
    }
];

const icons = {
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',

    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',

    phone: '<path d="M8 3H5a2 2 0 0 0-2 2c0 9 7 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 3a12 12 0 0 1-7-7l3-2-2-5Z"/>',

    pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',

    message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/><path d="M8 12h8"/>',

    "fb-messenger": '<path d="M12 3C6.9 3 3 6.6 3 11.1c0 2.6 1.3 4.9 3.4 6.3v2.1l3.1-1.5c.8.2 1.6.3 2.5.3 5.1 0 9.2-3.9 9.2-8.7S17.1 3 12 3Z"/><path d="m13.5 7.5-4 5h3l-1 4 4.5-5h-3l.5-4Z"/>',

    line: '<path d="M12 3C6.8 3 2.8 6.7 2.8 11.3c0 2.6 1.3 4.9 3.5 6.3l-.4 3.1 3.4-1.5c.9.3 1.8.5 2.7.5 5.2 0 9.2-3.8 9.2-8.4S17.2 3 12 3Z"/><text x="12" y="13.2" text-anchor="middle" font-family="Arial, sans-serif" font-size="4.3" font-weight="700" fill="currentColor" stroke="none">LINE</text>',

    shield: '<path d="m12 3 8 4v5c0 5-8 9-8 9s-8-4-8-9V7l8-4Z"/><path d="m9 12 2 2 4-4"/>',

    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M21 20v-3a5 5 0 0 0-4-5"/>',

    graduation: '<path d="m2 10 10-5 10 5-10 5-10-5ZM6 12v5c4 3 8 3 12 0v-5M22 10v6"/>',

    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',

    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',

    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',

    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',

    close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function el(tag, className = "", content = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = content;
    return node;
}

function text(node) {
    return node?.textContent.trim().replace(/\s+/g, " ") || "";
}

/* ICON SYSTEM */

function icon(name, className = "") {
    const node = el("span", className);
    node.dataset.icon = name;
    node.setAttribute("aria-hidden", "true");

    node.innerHTML =
        `<svg viewBox="0 0 24 24" aria-hidden="true">
      ${icons[name] || ""}
    </svg>`;

    return node;
}

function inlineIcon(name, className) {
    const node = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg"
    );

    node.setAttribute("class", className);
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("fill", "none");
    node.setAttribute("stroke", "currentColor");
    node.setAttribute("stroke-linecap", "round");
    node.setAttribute("stroke-linejoin", "round");
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = icons[name] || "";

    return node;
}

function renderIcons() {
    document.querySelectorAll("[data-icon]").forEach(node => {
        node.setAttribute("aria-hidden", "true");

        node.innerHTML =
            `<svg viewBox="0 0 24 24" aria-hidden="true">
        ${icons[node.dataset.icon] || ""}
      </svg>`;
    });
}

renderIcons();

/* PRESERVE ORIGINAL CONTENT */

function clean(node) {
    const clone = node.cloneNode(true);

    clone.querySelectorAll(
        "script, style, [data-dismiss], .close-modal"
    ).forEach(n => n.remove());

    [clone, ...clone.querySelectorAll("*")].forEach(n => {
        [...n.attributes].forEach(attr => {
            if (attr.name.startsWith("on")) {
                n.removeAttribute(attr.name);
            }
        });
    });

    clone.querySelectorAll("img").forEach(img => {
        const src = img.getAttribute("src");

        if (src) img.src = new URL(src, BASE).href;

        img.loading = "lazy";
        img.decoding = "async";
    });

    clone.querySelectorAll('a[href="#"]').forEach(a => {
        a.replaceWith(el("strong", "", text(a)));
    });

    return clone;
}

function disclosure(title, id, className = "") {
    const details = el("details", className);

    if (id) details.id = id;

    details.append(el("summary", "", title));
    return details;
}

/* MOBILE NAVIGATION */

function setMenu(open) {
    navigation.classList.toggle("open", open);

    menu.setAttribute("aria-expanded", String(open));

    menu.replaceChildren(
        icon(open ? "close" : "menu"),
        document.createTextNode(open ? "ปิดเมนู" : "เมนู")
    );
}

menu.addEventListener("click", () => {
    setMenu(!navigation.classList.contains("open"));
});

navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", e => {
    if (
        e.key === "Escape" &&
        navigation.classList.contains("open")
    ) {
        setMenu(false);
        menu.focus();
    }
});

/* ABOUT PDC */

function buildAbout(source) {
  const container = $("about-content");
  const heading = document.querySelector("#about h2");

  const language = el("div", "about-language");
  language.setAttribute("role", "group");
  language.setAttribute("aria-label", "เลือกภาษา / Language");

  const thaiButton = el("button", "", "ภาษาไทย");
  const englishButton = el("button", "", "English");

  thaiButton.type = "button";
  englishButton.type = "button";

  language.append(thaiButton, englishButton);
  container.before(language);

  function render(lang) {
    container.replaceChildren();

    thaiButton.classList.toggle("active", lang === "th");
    englishButton.classList.toggle("active", lang === "en");

    thaiButton.setAttribute("aria-pressed", String(lang === "th"));
    englishButton.setAttribute("aria-pressed", String(lang === "en"));

    heading.textContent = lang === "th"
      ? "ใส่ใจทุกการดูแล"
      : "Caring for you like family";

    heading.lang = lang;
    container.lang = lang;

    aboutItems.forEach((item, index) => {
      const card = el(
        "article",
        index === 0
          ? "about-item featured"
          : "about-item"
      );

      card.id = item.id;

      if (index === 0) {
        card.append(el("div", "since", "Since 1992"));
      } else {
        const title = el("div", "about-title");

        title.append(
          icon(item.icon, "icon-box"),
          el("h3", "", lang === "th" ? item.th : item.en)
        );

        card.append(title);
      }

      card.append(
        el("p", "", lang === "th" ? item.thai : item.english)
      );

      container.append(card);
    });
  }

  thaiButton.addEventListener("click", () => render("th"));
  englishButton.addEventListener("click", () => render("en"));

  render("th");
}


/* SERVICES AND PRICES */

function buildPrices(source) {
    source.querySelectorAll("#accordionServices > .card")
        .forEach((card, index) => {

            const button = card.querySelector("button[data-target]");
            const id = button.dataset.target.slice(1);

            const original = source.querySelector("#" + id);
            const table = clean(original.querySelector("table"));

            table.className = "price-table";

            const rows = [...table.querySelectorAll("tbody tr")];

            rows.forEach((row, i) => {
                const heading = row.querySelector("th");
                const price = row.querySelector("td");

                if (!text(price)) {
                    row.classList.add("subgroup");
                }

                if (
                    rows.length === priceEnglish[index]?.length &&
                    priceEnglish[index][i] &&
                    heading
                ) {
                    const english = el(
                        "small",
                        "english",
                        priceEnglish[index][i]
                    );

                    english.lang = "en";
                    heading.append(english);
                }
            });

            const group = disclosure(
                text(button),
                id,
                "price-group"
            );

            group.append(table);
            group.open = index === 0;

            $("prices").append(group);

            const option = el(
                "option",
                "",
                categoryLabels[index] || text(button)
            );

            option.value = id;
            $("category").append(option);
        });

    source.querySelectorAll("#services h3.section-subheading")
        .forEach(p => {
            $("price-note").append(el("p", "", text(p)));
        });
}

let savedPriceState = null;

function filterPrices(openSelected = false) {
    const query = $("price-search").value
        .trim().toLowerCase();

    const selected = $("category").value;

    const groups = [
        ...document.querySelectorAll(".price-group")
    ];

    if (query && !savedPriceState) {
        savedPriceState = new Map(
            groups.map(group => [group, group.open])
        );
    }

    let total = 0;

    groups.forEach(group => {
        const category = text(group.querySelector("summary"))
            .toLowerCase();

        const rows = [
            ...group.querySelectorAll("tbody tr")
        ];

        let matches = 0;
        let subgroup = "";

        rows.forEach(row => {
            if (row.classList.contains("subgroup")) {
                subgroup = text(row).toLowerCase();
                row.hidden = Boolean(query);
                return;
            }

            const extra = row.querySelector("th[style]")
                ? subgroup
                : "";

            const searchable =
                (category + " " + text(row) + " " + extra)
                    .toLowerCase();

            row.hidden = Boolean(query) &&
                !searchable.includes(query);

            if (!row.hidden) matches++;
        });

        rows.filter(row =>
            row.classList.contains("subgroup")
        ).forEach(row => {
            let next = row.nextElementSibling;
            let hasVisibleChildren = false;

            while (
                next &&
                next.querySelector("th[style]")
            ) {
                if (!next.hidden) hasVisibleChildren = true;
                next = next.nextElementSibling;
            }

            row.hidden = Boolean(query) && !hasVisibleChildren;
        });

        group.hidden =
            (selected && group.id !== selected) ||
            matches === 0;

        if (!group.hidden) {
            total += matches;
        }

        if (query && !group.hidden) {
            group.open = true;
        } else if (!query && savedPriceState) {
            group.open = savedPriceState.get(group);
        }

        if (openSelected && selected === group.id) {
            group.open = true;
        }
    });

    if (!query) savedPriceState = null;

    $("price-status").textContent =
        query || selected
            ? total
                ? `พบ ${total} รายการ`
                : "ไม่พบรายการที่ค้นหา กรุณาลองคำค้นอื่น"
            : "";
}

$("price-search").addEventListener("input", () => {
    filterPrices();
});

$("category").addEventListener("change", () => {
    filterPrices(true);
});

/* DENTIST DIRECTORY */

function buildDentists(source) {
    const profiles = new Map();
    const specialties = [];
    const language =
        document.documentElement.lang === "en" ? "en" : "th";

    source.querySelectorAll("#team .dentist-group")
        .forEach((group, index) => {

            const originalTitle = text(group.querySelector("h5"));

            specialties.push(originalTitle);

            const option = el(
                "option",
                "",
                specialtyLabels[index] || originalTitle
            );

            option.value = String(index);
            $("specialty").append(option);

            group.querySelectorAll(".row").forEach(row => {
                const columns = row.querySelectorAll(
                    ":scope > .dentist"
                );

                if (columns.length !== 2) return;

                const thai = [
                    ...columns[0].querySelectorAll(
                        "p:not(.dentist-schedule-source)"
                    )
                ].map(text).filter(Boolean);

                const english = [
                    ...columns[1].querySelectorAll(
                        "p:not(.dentist-schedule-source)"
                    )
                ].map(text).filter(Boolean);

                const key = thai[0] + "|" + english[0];

                if (!profiles.has(key)) {
                    profiles.set(key, {
                        thai: thai[0],
                        english: english[0],
                        groups: new Set(),
                        thaiCredentials: new Set(),
                        englishCredentials: new Set()
                    });
                }

                const profile = profiles.get(key);

                profile.groups.add(index);

                thai.slice(1).forEach(value => {
                    profile.thaiCredentials.add(value);
                });

                english.slice(1).forEach(value => {
                    profile.englishCredentials.add(value);
                });
            });
        });

    profiles.forEach(profile => {
        const card = el("article", "dentist dentist-card");

        card.dataset.groups = [...profile.groups].join(",");

        card.append(el("h3", "", profile.thai));

        const englishName = el(
            "span", "english", profile.english
        );

        englishName.lang = "en";
        card.append(englishName);

        const tags = el("div", "tags");

        profile.groups.forEach(index => {
            const tag = el(
                "span",
                "tag",
                specialtyLabels[index] || specialties[index]
            );

            tag.title = specialties[index];
            tags.append(tag);
        });

        card.append(tags);

        const schedule = buildDentistSchedule(profile, language);
        if (schedule) card.append(schedule);

        const credentials = el("details", "credentials");
        const summary = el("summary");
        const label = el("span", "summary-label");

        label.append(
            icon("graduation"),
            el("span", "when-closed", "ดูวุฒิการศึกษา"),
            el("span", "when-open", "ซ่อนวุฒิการศึกษา")
        );

        summary.append(label);
        credentials.append(summary);

        [
            ["th", profile.thaiCredentials],
            ["en", profile.englishCredentials]
        ].forEach(([lang, values]) => {
            const list = el("ul");
            list.lang = lang;

            values.forEach(value => {
                list.append(el("li", "", value));
            });

            credentials.append(list);
        });

        card.append(credentials);
        $("dentists").append(card);
    });

    if ([...$("dentists").children]
        .some(card => card.querySelector(".dentist-schedule"))) {
        $("specialty").closest(".filter-box")
            .before(buildDentistNotice(language));
    }

    filterDentists();
}

function localizedScheduleText(value, language) {
    if (typeof value === "string") return value.trim();
    if (!value || typeof value !== "object") return "";

    const localized = value[language] ||
        value[language === "th" ? "en" : "th"];

    return typeof localized === "string" ? localized.trim() : "";
}

function buildDentistSchedule(profile, language) {
    const key = `${profile.thai}|${profile.english}`;
    const sourceEntries = dentistSchedules.get(key);
    if (!Array.isArray(sourceEntries)) return null;

    const entries = sourceEntries.map(entry => {
        if (!entry || typeof entry !== "object") return null;

        const days = localizedScheduleText(entry.days, language);
        const time = localizedScheduleText(entry.time, language);
        if (!days || !time) return null;

        return {
            days,
            time,
            weeks: localizedScheduleText(entry.weeks, language)
        };
    }).filter(Boolean);

    if (!entries.length) return null;

    const section = el("section", "dentist-schedule");
    const header = el("div", "dentist-schedule__header");
    const title = el(
        "h3",
        "dentist-schedule__title",
        language === "en" ? "Consultation Hours" : "วันและเวลาออกตรวจ"
    );

    title.lang = language;
    header.append(
        inlineIcon("calendar", "dentist-schedule__icon"),
        title
    );
    section.append(header);

    const list = el("ul", "dentist-schedule__list");
    entries.forEach(entry => {
        const item = el("li", "dentist-schedule__entry");
        const row = el("div", "dentist-schedule__row");
        const days = el("span", "dentist-schedule__days", entry.days);
        const time = el("span", "dentist-schedule__time", entry.time);

        days.lang = language;
        time.lang = language;
        row.append(days, time);
        item.append(row);

        if (entry.weeks) {
            const weeks = el(
                "p",
                "dentist-schedule__weeks",
                entry.weeks
            );
            weeks.lang = language;
            item.append(weeks);
        }

        list.append(item);
    });

    section.append(list);
    return section;
}

function buildDentistNotice(language) {
    const notice = el("aside", "dentist-notice");
    const message = el(
        "p",
        "",
        language === "en"
            ? "Consultation hours are subject to change. Please contact the clinic to schedule an appointment in advance."
            : "วันและเวลาออกตรวจอาจมีการเปลี่ยนแปลง กรุณาติดต่อคลินิกเพื่อนัดหมายล่วงหน้า"
    );

    message.lang = language;
    notice.append(inlineIcon("info", "dentist-notice__icon"), message);
    return notice;
}

function filterDentists() {
    const selected = $("specialty").value;

    let count = 0;

    document.querySelectorAll(".dentist").forEach(card => {
        card.hidden = selected !== "" &&
            !card.dataset.groups.split(",").includes(selected);

        if (!card.hidden) count++;
    });

    $("dentist-count").textContent =
        `แสดงทันตแพทย์ ${count} ท่าน`;
}

$("specialty").addEventListener("change", filterDentists);

/* DENTAL KNOWLEDGE ALBUM */

function buildKnowledge(source) {
    source.querySelectorAll("#knowledge .portfolio-link")
        .forEach(link => {

            const id = link.getAttribute("href").slice(1);

            const thai = text(
                link.querySelector(".portfolio-caption-heading")
            );

            const english = text(
                link.querySelector(".portfolio-caption-subheading")
            );

            const original = source.querySelector(
                "#" + id + " .modal-body"
            );

            if (!original) return;

            const content = clean(original);

            content.querySelectorAll("[id]").forEach(node => {
                subsectionLinks.set(node.id, id);
            });

            articles.set(id, content);

            const card = el("button", "article-card");
            card.type = "button";
            card.id = id;

            const originalImage = link.querySelector("img");

            if (originalImage) {
                const img = el("img");

                img.src = new URL(
                    originalImage.getAttribute("src"), BASE
                ).href;

                img.alt = "";
                img.loading = "lazy";
                img.decoding = "async";

                card.append(img);
            }

            const label = el("span", "card-content");

            label.append(
                el("strong", "", thai),
                el("span", "english", english),
                el("span", "read-more", "อ่านบทความ →")
            );

            card.append(label);

            card.addEventListener("click", () => {
                openArticle(id, true);
            });

            $("album").append(card);
        });

    updateAlbumButtons();
}

function updateAlbumButtons() {
    $("prev").disabled = album.scrollLeft <= 2;

    $("next").disabled =
        album.scrollLeft + album.clientWidth >=
        album.scrollWidth - 2;
}

function scrollAlbum(direction) {
    const card = album.querySelector(".article-card");

    if (!card || album.classList.contains("expanded")) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    album.scrollBy({
        left: direction * (card.offsetWidth + 14),
        behavior: reducedMotion ? "auto" : "smooth"
    });
}

$("prev").addEventListener("click", () => scrollAlbum(-1));
$("next").addEventListener("click", () => scrollAlbum(1));

album.addEventListener("scroll", updateAlbumButtons);
window.addEventListener("resize", updateAlbumButtons);

$("show-all").addEventListener("click", () => {
    const expanded = album.classList.toggle("expanded");

    $("show-all").setAttribute(
        "aria-expanded", String(expanded)
    );

    $("prev").hidden = expanded;
    $("next").hidden = expanded;
    $("album-hint").hidden = expanded;

    $("show-all-label").textContent = expanded
        ? "กลับไปยังอัลบั้ม"
        : "ดูหัวข้อทั้งหมด (10)";

    if (!expanded) {
        album.scrollLeft = 0;
        updateAlbumButtons();
    }

    $("knowledge").scrollIntoView({
        behavior: "auto",
        block: "start"
    });
});

/* FULL-SCREEN ARTICLE READER */

let activeArticle = null;
let previousFocus = null;

function openArticle(id, pushHistory = false, subsection = "") {
    const original = articles.get(id);

    if (!original) return;

    if (pushHistory) {
        history.pushState(
            { pdcReader: true },
            "",
            "#" + id
        );
    }

    if (activeArticle === id && reader.open) {
        if (subsection) {
            document.getElementById(subsection)
                ?.scrollIntoView();
        }

        return;
    }

    if (!reader.open) {
        previousFocus = document.activeElement;
    }

    activeArticle = id;
    readerBody.replaceChildren();

    const article = el("article");
    const content = original.cloneNode(true);

    while (content.firstChild) {
        article.append(content.firstChild);
    }

    const headings = [
        ...article.querySelectorAll("h3, h4, h5")
    ];

    if (headings.length > 1) {
        const toc = el("details", "article-toc");

        toc.open = true;
        toc.append(el("summary", "", "สารบัญบทความ"));

        const nav = el("nav");

        nav.setAttribute(
            "aria-label", "สารบัญบทความ"
        );

        headings.forEach(heading => {
            const button = el("button", "", text(heading));

            button.type = "button";

            button.addEventListener("click", () => {
                heading.scrollIntoView({
                    behavior: "auto",
                    block: "start"
                });

                heading.tabIndex = -1;

                heading.focus({
                    preventScroll: true
                });
            });

            nav.append(button);
        });

        toc.append(nav);

        const firstImage = article.querySelector("img");
        const title = article.querySelector("h2");

        if (firstImage) {
            firstImage.after(toc);
        } else if (title) {
            title.after(toc);
        } else {
            article.prepend(toc);
        }
    }

    const bottomClose = el(
        "button",
        "button secondary full-width",
        "ปิดบทความและกลับสู่เว็บไซต์"
    );

    bottomClose.type = "button";

    bottomClose.addEventListener("click", closeArticle);

    article.append(bottomClose);
    readerBody.append(article);

    if (!reader.open) reader.showModal();

    document.body.classList.add("reading");

    readerBody.scrollTop = 0;

    $("close-reader").focus({
        preventScroll: true
    });

    if (subsection) {
        document.getElementById(subsection)
            ?.scrollIntoView();
    }
}

function dismissArticle() {
    if (reader.open) reader.close();

    activeArticle = null;
    document.body.classList.remove("reading");

    readerBody.replaceChildren();

    previousFocus?.focus({
        preventScroll: true
    });
}

function closeArticle() {
    if (history.state?.pdcReader) {
        history.back();
    } else {
        history.replaceState(null, "", "#knowledge");
        dismissArticle();
    }
}

$("close-reader").addEventListener("click", closeArticle);

reader.addEventListener("cancel", e => {
    e.preventDefault();
    closeArticle();
});

function handleLocation() {
    const id = location.hash.slice(1);

    if (articles.has(id)) {
        openArticle(id);
    } else if (subsectionLinks.has(id)) {
        openArticle(
            subsectionLinks.get(id),
            false,
            id
        );
    } else {
        if (reader.open) dismissArticle();

        const target = document.getElementById(id);

        if (target?.classList.contains("price-group")) {
            $("price-search").value = "";
            $("category").value = "";
            filterPrices();
        }

        const details = target?.closest("details");

        if (details) details.open = true;
    }
}

window.addEventListener("popstate", handleLocation);
window.addEventListener("hashchange", handleLocation);

/* FAQ — FULL ORIGINAL CONTENT */

function buildFAQ(source) {
    source.querySelectorAll("#accordionFAQ > .card")
        .forEach(card => {

            const button = card.querySelector(
                "button[data-target]"
            );

            const id = button.dataset.target.slice(1);

            const original = source.querySelector(
                "#" + id + " .card-body"
            );

            const question = text(button)
                .replace("กาพแพร่ระบาด", "การแพร่ระบาด");

            const details = el("details", "faq-item");
            details.id = id;

            const summary = el("summary");
            const label = el("span", "summary-label");

            label.append(
                icon("message"),
                el("span", "", question)
            );

            summary.append(label);
            details.append(summary);

            const answer = clean(original);
            answer.className = "faq-answer";

            details.append(answer);
            $("questions").append(details);
        });
}

/* ORIGINAL LOCATION MAP */

function buildMap(source) {
    const original = source.querySelector("#contact iframe");

    if (!original) return;

    const map = clean(original);

    map.title = "แผนที่ศูนย์ทันตกรรม พีดีซี";
    map.loading = "lazy";
    map.removeAttribute("aria-hidden");

    $("map").append(map);
}

/* INITIALIZE WEBSITE */

async function initialize() {
    try {
        const response = await fetch(SOURCE);
        if (!response.ok) {
            throw new Error(`content.html returned HTTP ${response.status}`);
        }

        const template = document.createElement("template");
        template.innerHTML = await response.text();
        const source = template.content;

        const serviceCount = source.querySelectorAll(
            "#accordionServices > .card"
        ).length;

        const faqCount = source.querySelectorAll(
            "#accordionFAQ > .card"
        ).length;

        const articleCount = source.querySelectorAll(
            "#knowledge .portfolio-link"
        ).length;

        if (
            serviceCount !== 8 ||
            faqCount !== 13 ||
            articleCount !== 10
        ) {
            throw new Error("Unexpected source content structure.");
        }

        buildAbout(source);
        buildPrices(source);
        buildDentists(source);
        buildKnowledge(source);
        buildFAQ(source);
        buildMap(source);

        $("status").hidden = true;

        handleLocation();

        if (location.hash && !reader.open) {
            document.getElementById(location.hash.slice(1))
                ?.scrollIntoView();
        }

    } catch (error) {
        console.error(error);

        $("status").textContent =
            "ไม่สามารถโหลดข้อมูลได้ กรุณาลองรีเฟรชหน้าเว็บไซต์";

        const link = el(
            "a",
            "",
            " หรือโทร 081 684 9616"
        );

        link.href = "tel:+66816849616";
        link.style.textDecoration = "underline";

        $("status").append(link);
    }
}

initialize();