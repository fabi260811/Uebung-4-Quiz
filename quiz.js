// Einsteigerfreundliche Quiz-Logik (einfach gehalten)

// Ein Quiz mit 5 Fragen (jede Frage ist auf einer eigenen Seite: Level1.html bis Level5.html)
var QUESTIONS = [
  {
    question: "Wie heißt die Hauptstadt von Äquatorialguinea?",
    answers: ["Malabo", "Ciudad de la Paz", "Libreville", "Kairo"],
    correctIndex: 0,
  },
  {
    question: "Wie viele Kontinente gibt es auf der Erde?",
    answers: ["5", "6", "7", "8"],
    correctIndex: 2,
  },
  {
    question: "Welche Farbe entsteht aus Blau und Gelb?",
    answers: ["Grün", "Orange", "Lila", "Grau"],
    correctIndex: 0,
  },
  {
    question: "Wie viele Minuten hat eine Stunde?",
    answers: ["30", "45", "60", "90"],
    correctIndex: 2,
  },
  {
    question: "Was bedeutet HTML?",
    answers: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "Home Tool Markup Language",
      "Hyperlinks and Text Markup Language",
    ],
    correctIndex: 0,
  },
];

var form = document.getElementById("quiz");
if (!form) {
  // Wenn wir nicht auf einer Level-Seite sind, dann passiert nichts.
} else {
  // data-level ist hier die Seiten-Nummer (1 bis 5)
  var level = parseInt(form.getAttribute("data-level"), 10);
  var totalQuestions = QUESTIONS.length;

  // Score speichern, damit er von Seite zu Seite mitgeht
  var scoreText = sessionStorage.getItem("quizScore");
  var score = 0;
  if (scoreText) score = parseInt(scoreText, 10);
  if (isNaN(score)) score = 0;

  var questionTextEl = document.getElementById("questionText");
  var answersEl = document.getElementById("answers");
  var feedbackEl = document.getElementById("feedback");
  var progressEl = document.getElementById("progress");
  var nextBtn = document.getElementById("nextBtn");

  var locked = false;

  function removeAllChildren(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function setFeedback(text, type) {
    feedbackEl.textContent = text;
    feedbackEl.className = "feedback";
    if (type === "good") feedbackEl.className = "feedback good";
    if (type === "bad") feedbackEl.className = "feedback bad";
  }

  function renderQuestion() {
    locked = false;
    setFeedback("", "");
    nextBtn.disabled = false;

    // Level1.html zeigt Frage 1, Level2.html zeigt Frage 2, usw.
    var index = level - 1;
    var q = QUESTIONS[index];
    questionTextEl.textContent = q.question;
    progressEl.textContent =
      "Frage " + (index + 1) + " von " + totalQuestions;

    removeAllChildren(answersEl);

    for (var i = 0; i < q.answers.length; i++) {
      var label = document.createElement("label");
      label.className = "option";

      var input = document.createElement("input");
      input.type = "radio";
      input.name = "answer";
      input.value = String(i);
      input.id = "a_" + level + "_" + index + "_" + i;

      var span = document.createElement("span");
      span.textContent = q.answers[i];

      label.setAttribute("for", input.id);
      label.appendChild(input);
      label.appendChild(span);
      answersEl.appendChild(label);
    }
  }

  function getSelectedIndex() {
    var checked = form.querySelector('input[name="answer"]:checked');
    if (!checked) return null;
    var n = parseInt(checked.value, 10);
    if (isNaN(n)) return null;
    return n;
  }

  function lockOptions(correctIndex, pickedIndex) {
    var inputs = answersEl.querySelectorAll('input[type="radio"]');
    for (var i = 0; i < inputs.length; i++) {
      var input = inputs[i];
      input.disabled = true;

      var idx = parseInt(input.value, 10);
      var label = input.parentNode;
      if (!label) continue;

      label.classList.remove("correct");
      label.classList.remove("wrong");

      if (idx === correctIndex) label.classList.add("correct");
      if (pickedIndex !== null && idx === pickedIndex && idx !== correctIndex) {
        label.classList.add("wrong");
      }
    }
  }

  function renderResult() {
    var total = totalQuestions;
    var percent = 0;
    if (total > 0) percent = Math.round((score / total) * 100);

    form.innerHTML =
      '<div class="card result">' +
      "<h2>Fertig!</h2>" +
      "<p>Du hast <strong>" +
      score +
      "</strong> von <strong>" +
      total +
      "</strong> Punkten erreicht (" +
      percent +
      "%).</p>" +
      '<div class="actions">' +
      '<button type="button" id="restartBtn">Nochmal</button>' +
      "</div>" +
      "</div>";

    var restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", function () {
        sessionStorage.removeItem("quizScore");
        window.location.href = "Level1.html";
      });
    }
  }

  // Nur ein Button:
  // - du wählst eine Antwort
  // - klickst auf "Nächste Frage"
  // - die Antwort wird bewertet und danach geht es automatisch weiter
  nextBtn.addEventListener("click", function () {
    if (locked) return;

    var picked = getSelectedIndex();
    if (picked === null) {
      setFeedback("Bitte wähle eine Antwort aus.", "");
      return;
    }

    locked = true;
    nextBtn.disabled = true;

    var index = level - 1;
    var q = QUESTIONS[index];
    var correct = q.correctIndex;

    if (picked === correct) {
      score = score + 1;
      sessionStorage.setItem("quizScore", String(score));
      setFeedback("Richtig!", "good");
    } else {
      setFeedback("Leider falsch. Richtig wäre: " + q.answers[correct] + ".", "bad");
    }

    lockOptions(correct, picked);

    progressEl.textContent =
      "Frage " + (index + 1) + " von " + totalQuestions;

    // Kurzer Moment, damit man das Feedback sieht, dann nächste Seite
    window.setTimeout(function () {
      var nextLevel = level + 1;
      if (nextLevel <= totalQuestions) {
        window.location.href = "Level" + nextLevel + ".html";
      } else {
        window.location.href = "result.html";
      }
    }, 500);
  });

  // Wenn man z.B. Level6.html öffnen würde, gibt es keine Frage
  if (level < 1 || level > totalQuestions) {
    questionTextEl.textContent = "Keine Fragen vorhanden.";
    removeAllChildren(answersEl);
    progressEl.textContent = "";
    setFeedback("Für dieses Level sind noch keine Fragen hinterlegt.", "");
  } else {
    renderQuestion();
  }
}

