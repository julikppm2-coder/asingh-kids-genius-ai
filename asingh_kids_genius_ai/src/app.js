
import { curriculum } from "./curriculum-plan.js";
import { lessonLibrary } from "./lesson-library.js";
import { extraLessons } from "./extra-lessons.js";
import { askTutor } from "./ai-tutor.js";
import { getActivities, attachPad } from "./handwriting.js";
import { printWorksheet } from "./worksheet-generator.js";
import { speakAppText, stopAppSpeech } from "./native-tts.js";

Object.keys(extraLessons).forEach(k => {
  if (lessonLibrary[k]) {
    lessonLibrary[k].push(...extraLessons[k]);
  }
});

const $ = s => document.querySelector(s);

let lang = "hi";
let age = "3-5";
let score = Number(localStorage.getItem("akga-score") || 0);
let answer = 0;
let first = null;
let locked = false;
let matched = 0;
let activities = [];
let pad;

const say = (h, e) => lang === "en" ? e : h;

function points(n = 1) {
  score += n;
  localStorage.setItem("akga-score", score);
  $("#points").textContent = score;
}

function show(page) {
  document.querySelectorAll(".page").forEach(x =>
    x.classList.add("hide")
  );

  $("#page-" + page)?.classList.remove("hide");

  document.querySelectorAll(".nav button").forEach(x =>
    x.classList.toggle("active", x.dataset.page === page)
  );
}

async function speak(text) {
  try {
    await speakAppText(text, lang);
  } catch (error) {
    console.error("Voice error:", error);
  }
}

function lessons() {
  const box = $("#lessons");
  if (!box) return;

  box.innerHTML = "";

  const groups = [
    ...new Set((lessonLibrary[age] || []).map(x => x.unit))
  ];

  groups.forEach((group, i) => {
    const section = document.createElement("div");
    section.className = "lesson-group";

    const heading = document.createElement("h3");
    heading.textContent = ["🔤 ", "🔢 ", "🌱 ", "🎨 "][i % 4] + group;
    section.append(heading);

    lessonLibrary[age]
      .filter(x => x.unit === group)
      .forEach(item => {
        const b = document.createElement("button");
        b.className = "lesson";

        const t = document.createElement("b");
        const d = document.createElement("small");

        t.textContent = item.emoji + " " + item.title;
        d.textContent = say(
          "पाठ पढ़ने के लिए खोलें",
          "Open this lesson"
        );

        b.append(t, d);
        b.onclick = () => openLesson(item);
        section.append(b);
      });

    box.append(section);
  });
}

function openLesson(item) {
  const p = $("#lesson-detail");
  if (!p) return;

  p.classList.remove("hide");
  p.innerHTML = "";

  const h = document.createElement("h3");
  const body = document.createElement("p");
  const example = document.createElement("div");
  const q = document.createElement("p");
  const opts = document.createElement("div");
  const feedback = document.createElement("p");

  h.textContent = item.emoji + " " + item.title;
  body.textContent = lang === "hi" ? item.hi : item.en;

  example.className = "lesson-example";
  example.textContent = lang === "hi"
    ? item.exampleHi
    : item.exampleEn;

  q.className = "lesson-question";
  q.textContent = lang === "hi" ? item.qHi : item.qEn;

  opts.className = "lesson-options";

  item.options.forEach((v, i) => {
    const b = document.createElement("button");
    b.className = "secondary";
    b.textContent = v;

    b.onclick = () => {
      feedback.textContent = i === item.answer
        ? say("शाबाश! सही उत्तर 🌟", "Well done! Correct 🌟")
        : say("कोई बात नहीं, फिर कोशिश करो।", "Not quite. Try again.");

      if (i === item.answer && !b.dataset.rewarded) {
        points();
        b.dataset.rewarded = "yes";
      }
    };

    opts.append(b);
  });

  feedback.setAttribute("aria-live", "polite");

  const listen = document.createElement("button");
  listen.className = "secondary";
  listen.type = "button";
  listen.textContent = say("🔊 पाठ सुनें", "🔊 Listen to lesson");

  listen.onclick = () => speak(
    lang === "hi"
      ? `${item.title}. ${item.hi}. ${item.exampleHi}`
      : `${item.title}. ${item.en}. ${item.exampleEn}`
  );

  p.append(h, listen, body, example, q, opts, feedback);
  p.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function writing() {
  activities = getActivities(age, lang);

  const s = $("#activity");
  if (!s) return;

  s.innerHTML = "";

  activities.forEach((a, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = a.group + " — " + a.prompt;
    s.append(o);
  });

  updateWriting();
}

function updateWriting() {
  const a = activities[Number($("#activity")?.value) || 0];
  if (!a) return;

  $("#prompt").textContent = a.prompt;
  $("#model").textContent = a.guide;
  pad?.clear();
}

function quiz() {
  const max = age === "3-5" ? 5 : 20;

  const a = 1 + Math.floor(Math.random() * max);
  const b = 1 + Math.floor(Math.random() * max);

  const subtract = age === "6-8" && Math.random() > 0.5;

  const left = subtract ? Math.max(a, b) : a;
  const right = subtract ? Math.min(a, b) : b;

  answer = subtract ? left - right : left + right;

  $("#question").textContent =
    `${left} ${subtract ? "−" : "+"} ${right} = ?`;

  $("#answers").innerHTML = "";

  [answer, Math.max(1, answer - 1), answer + 1]
    .sort(() => Math.random() - 0.5)
    .forEach(n => {
      const x = document.createElement("button");
      x.textContent = n;

      x.onclick = () => {
        if (n === answer) {
          $("#feedback").textContent = say(
            "शाबाश! सही जवाब 🎉",
            "Great! Correct 🎉"
          );
          points();
        } else {
          $("#feedback").textContent = say(
            "फिर कोशिश करो।",
            "Try again."
          );
        }
      };

      $("#answers").append(x);
    });

  $("#feedback").textContent = "";
}

function memory() {
  const deck = ["🍎", "🐱", "⭐", "🚗", "🍎", "🐱", "⭐", "🚗"]
    .sort(() => Math.random() - 0.5);

  first = null;
  locked = false;
  matched = 0;

  $("#memory").innerHTML = "";

  deck.forEach(symbol => {
    const b = document.createElement("button");
    b.textContent = "❔";

    b.onclick = () => {
      if (locked || b.classList.contains("open")) return;

      b.textContent = symbol;
      b.classList.add("open");

      if (!first) {
        first = { b, symbol };
      } else if (first.symbol === symbol) {
        first = null;
        matched++;
        points();

        if (matched === 4) {
          $("#feedback").textContent = say(
            "बहुत खूब! सभी जोड़े मिल गए।",
            "Excellent! All pairs matched."
          );
        }
      } else {
        locked = true;

        const prev = first.b;
        first = null;

        setTimeout(() => {
          prev.textContent = "❔";
          b.textContent = "❔";
          prev.classList.remove("open");
          b.classList.remove("open");
          locked = false;
        }, 650);
      }
    };

    $("#memory").append(b);
  });
}

function language() {
  document.documentElement.lang = lang;

  $("#lang").textContent = lang === "hi" ? "EN" : "हिंदी";

  document.querySelectorAll("[data-hi][data-en]").forEach(x => {
    x.textContent = x.dataset[lang];
  });

  $("#tagline").textContent = say(
    "खेलो, सीखो और आगे बढ़ो!",
    "Play, learn and grow!"
  );

  $("#hello").textContent = say(
    "नमस्ते नन्हे दोस्त!",
    "Hello, little friend!"
  );

  $("#welcome").textContent = say(
    "आज क्या सीखेंगे?",
    "What shall we learn today?"
  );

  $("#choose").textContent = say(
    "अपनी उम्र चुनें और सीखना शुरू करें।",
    "Choose your age group and start learning."
  );

  $("#home-title").textContent = say(
    "मेरी सीखने की दुनिया",
    "My learning world"
  );

  $("#tip").textContent = say(
    "हर दिन थोड़ा-थोड़ा सीखना अच्छी आदत है।",
    "Learning a little every day is a good habit."
  );

  $("#activity-label").textContent = say(
    "अभ्यास चुनें",
    "Choose practice"
  );

  $("#writing-note").textContent = say(
    "यह उंगली से लिखने का अभ्यास है; लिखावट की स्वचालित जाँच उपलब्ध नहीं है।",
    "Finger-writing practice; automatic handwriting scoring is not available."
  );

  $("#tutor-intro").textContent = say(
    "अक्षर, गिनती, रंग, फल या जानवरों के बारे में पूछो।",
    "Ask about letters, numbers, colours, fruits or animals."
  );

  $("#tutor-note").textContent = say(
    "यह ऑफलाइन बेसिक ट्यूटर है, वास्तविक ऑनलाइन AI नहीं। छोटे बच्चों के साथ माता-पिता रहें।",
    "This is an offline basic tutor, not live AI. Children should use it with a parent."
  );

  $("#ask").placeholder = say(
    "जैसे: आम क्या है?",
    "Example: What is a mango?"
  );

  lessons();
  writing();
}

document.querySelectorAll("[data-page]").forEach(b => {
  b.onclick = () => show(b.dataset.page);
});

document.querySelectorAll("[data-go]").forEach(b => {
  b.onclick = () => show(b.dataset.go);
});

document.querySelectorAll(".age").forEach(b => {
  b.onclick = () => {
    age = b.dataset.age;

    quiz();

    document.querySelectorAll(".age").forEach(x =>
      x.classList.toggle("active", x === b)
    );

    lessons();
    writing();
  };
});

$("#lang").onclick = async () => {
  await stopAppSpeech();
  lang = lang === "hi" ? "en" : "hi";
  language();
};

$("#activity").onchange = updateWriting;

$("#clear").onclick = () => pad?.clear();

$("#next-writing").onclick = () => {
  if (!activities.length) return;

  $("#activity").selectedIndex =
    ($("#activity").selectedIndex + 1) % activities.length;

  updateWriting();
};

$("#worksheet").onclick = () => {
  try {
    printWorksheet(age, lang);
  } catch (e) {
    alert("कृपया पॉप-अप की अनुमति दें।");
  }
};

$("#next").onclick = quiz;
$("#reset-memory").onclick = memory;

$("#ask-form").onsubmit = async e => {
  e.preventDefault();

  const q = $("#ask").value.trim();
  if (!q) return;

  $("#reply").textContent = say("सोच रहा हूँ…", "Thinking…");

  try {
    const response = await askTutor(q, lang, age);
    $("#reply").textContent = response;
    points();
  } catch (error) {
    $("#reply").textContent = say(
      "अभी जवाब नहीं मिल पाया। फिर कोशिश करें।",
      "Could not get an answer. Please try again."
    );
  }
};

$("#points").textContent = score;

pad = attachPad($("#pad"));

lessons();
writing();
quiz();
memory();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch(error => console.error("Service worker:", error));
  });
}
