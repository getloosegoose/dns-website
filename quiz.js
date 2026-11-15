// The quiz starts when the page opens. Each question is worth one point.
var quizForm = document.getElementById("quiz-form");
var timeLimit = 600;
var startTime;
var timerInterval;
var graded = false;
var correctAnswers = [
    "Domain Name System",
    "Time to live",
    "Find an IP address for a website name.",
    "A recursive resolver.",
    "A and AAAA only. A gives IPv4 addresses; AAAA gives IPv6 addresses.",
    "Root → TLD → authoritative.",
    "Up to five minutes (300 seconds).",
    "Cache poisoning.",
    "The authenticity and integrity of signed DNS data.",
    "The connection carrying DNS messages, using encryption."
];

function formatTime(seconds) {
    var minutes = Math.floor(seconds / 60);
    var remainingSeconds = seconds % 60;
    if (remainingSeconds < 10) {
        remainingSeconds = "0" + remainingSeconds;
    }
    return minutes + ":" + remainingSeconds;
}

function timeSpent() {
    // Use the clock so delayed timer updates do not give extra quiz time.
    return Math.min(timeLimit, Math.floor((Date.now() - startTime) / 1000));
}

function updateTimer() {
    var remaining = timeLimit - timeSpent();
    document.getElementById("timer").textContent = formatTime(remaining);
    if (remaining === 0 && !graded) {
        gradeQuiz(true);
    }
}

function gradeQuiz(timeExpired) {
    // Ignore repeated submissions until the user starts another attempt.
    if (graded) {
        return;
    }
    graded = true;
    clearInterval(timerInterval);
    var elapsed = timeSpent();
    if (elapsed >= timeLimit) {
        timeExpired = true;
    }
    document.getElementById("timer").textContent = formatTime(timeLimit - elapsed);

    var answers = [];
    answers[0] = document.getElementById("q1").value.trim().toLowerCase() === "domain name system";
    answers[1] = document.getElementById("q2").value.trim().toLowerCase() === "time to live";
    answers[2] = document.getElementById("q3-address").checked;
    answers[3] = document.getElementById("q4-resolver").checked;
    // A checkbox answer earns a point only when the exact set is selected.
    answers[4] = document.getElementById("q5-a").checked &&
        document.getElementById("q5-aaaa").checked &&
        !document.getElementById("q5-mx").checked &&
        !document.getElementById("q5-cname").checked;
    answers[5] = document.getElementById("q6").value === "root-tld-authoritative";
    answers[6] = document.getElementById("q7-five").checked;
    answers[7] = document.getElementById("q8-poisoning").checked;
    answers[8] = document.getElementById("q9-signed").checked;
    answers[9] = document.getElementById("q10-transport").checked;

    var score = 0;
    for (var i = 0; i < answers.length; i++) {
        var feedback = document.getElementById("feedback" + (i + 1));
        if (answers[i]) {
            score++;
            feedback.textContent = "Correct — 1/1 point. Correct answer: " + correctAnswers[i];
            feedback.className = "quiz-feedback correct";
        } else {
            feedback.textContent = "Incorrect — 0/1 points. Correct answer: " + correctAnswers[i];
            feedback.className = "quiz-feedback incorrect";
        }
        feedback.hidden = false;
        document.getElementById("question" + (i + 1)).disabled = true;
    }

    var percentage = score / answers.length * 100;
    var status = document.getElementById("result-status");
    if (percentage >= 70) {
        status.textContent = "Pass";
        status.className = "correct";
    } else {
        status.textContent = "Fail";
        status.className = "incorrect";
    }
    document.getElementById("result-score").textContent = "Correct answers: " + score +
        " of 10. Total score: " + score + "/10 (" + percentage + "%).";
    document.getElementById("result-time").textContent = "Time spent: " + formatTime(elapsed) + " (minutes:seconds).";
    if (timeExpired) {
        document.getElementById("result-message").textContent = "Time is up. Your quiz was graded automatically.";
    } else {
        document.getElementById("result-message").textContent = "Your quiz has been submitted.";
    }
    document.getElementById("submit-quiz").disabled = true;
    document.getElementById("results").hidden = false;
    document.getElementById("results").focus();
}

function resetQuiz() {
    clearInterval(timerInterval);
    quizForm.reset();
    graded = false;
    for (var i = 1; i <= 10; i++) {
        document.getElementById("question" + i).disabled = false;
        var feedback = document.getElementById("feedback" + i);
        feedback.textContent = "";
        feedback.className = "quiz-feedback";
        feedback.hidden = true;
    }
    var resultIds = ["result-status", "result-score", "result-time", "result-message"];
    for (var j = 0; j < resultIds.length; j++) {
        document.getElementById(resultIds[j]).textContent = "";
        document.getElementById(resultIds[j]).className = "";
    }
    document.getElementById("results").hidden = true;
    document.getElementById("submit-quiz").disabled = false;
    startTime = Date.now();
    document.getElementById("timer").textContent = "10:00";
    timerInterval = setInterval(updateTimer, 1000);
}

quizForm.addEventListener("submit", function (event) {
    event.preventDefault();
    gradeQuiz(false);
});

document.getElementById("retake-quiz").addEventListener("click", function () {
    resetQuiz();
    document.getElementById("q1").focus();
});

resetQuiz();
