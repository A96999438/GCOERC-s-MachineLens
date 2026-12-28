
const API_BASE_URL = "";

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messageList = document.getElementById("messageList");
const messagesContainer = document.getElementById("messagesContainer");
const welcomeScreen = document.getElementById("welcomeScreen");

const connectionStatus = document.getElementById("connectionStatus");
const connectionText = document.getElementById("connectionText");
const newChatButton = document.getElementById("newChatButton");

let isLoading = false;
let pendingQuestion = null;
let currentMachine = null;

/* --------------------------------------------------
   UTILITIES
-------------------------------------------------- */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function formatInlineMarkdown(text) {
    let safe = escapeHTML(text);

    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*(.*?)\*/g, "<em>$1</em>");

    return safe;
}

function renderMarkdown(text) {
    const lines = String(text).replace(/\r/g, "").split("\n");

    let html = "";
    let listType = null;

    function closeList() {
        if (listType) {
            html += `</${listType}>`;
            listType = null;
        }
    }

    for (const line of lines) {
        const trimmed = line.trim();

        if (!trimmed) {
            closeList();
            continue;
        }

        if (/^---+$/.test(trimmed)) {
            closeList();
            html += "<hr>";
            continue;
        }

        const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);

        if (heading) {
            closeList();
            const level = Math.min(heading[1].length + 1, 3);
            html += `<h${level}>${formatInlineMarkdown(heading[2])}</h${level}>`;
            continue;
        }

        const unordered = trimmed.match(/^[-*]\s+(.+)$/);
        const ordered = trimmed.match(/^\d+\.\s+(.+)$/);

        if (unordered) {
            if (listType !== "ul") {
                closeList();
                html += "<ul>";
                listType = "ul";
            }

            html += `<li>${formatInlineMarkdown(unordered[1])}</li>`;
            continue;
        }

        if (ordered) {
            if (listType !== "ol") {
                closeList();
                html += "<ol>";
                listType = "ol";
            }

            html += `<li>${formatInlineMarkdown(ordered[1])}</li>`;
            continue;
        }

        closeList();
        html += `<p>${formatInlineMarkdown(trimmed)}</p>`;
    }

    closeList();
    return html;
}

function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideWelcomeScreen() {
    welcomeScreen.style.display = "none";
}

function updateSendButton() {
    sendButton.disabled = isLoading || !messageInput.value.trim();
}

function resizeInput() {
    messageInput.style.height = "auto";
    messageInput.style.height =
        Math.min(messageInput.scrollHeight, 120) + "px";

    updateSendButton();
}

/* --------------------------------------------------
   CONNECTION STATUS
-------------------------------------------------- */

async function checkBackendConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: "GET"
        });

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        connectionStatus.classList.remove("offline");
        connectionStatus.classList.add("online");
        connectionText.textContent = "Connected";

    } catch (error) {
        connectionStatus.classList.remove("online");
        connectionStatus.classList.add("offline");
        connectionText.textContent = "Offline";
    }
}

/* --------------------------------------------------
   MESSAGE CREATION
-------------------------------------------------- */

function addUserMessage(text) {
    hideWelcomeScreen();

    const message = document.createElement("div");
    message.className = "message user";

    message.innerHTML = `
        <div class="message-avatar">YOU</div>

        <div class="message-content">
            <div class="message-name">You</div>
            <div class="message-bubble">
                ${escapeHTML(text).replace(/\n/g, "<br>")}
            </div>
        </div>
    `;

    messageList.appendChild(message);
    scrollToBottom();
}

function addTypingIndicator() {
    const message = document.createElement("div");

    message.className = "message";
    message.id = "typingIndicator";

    message.innerHTML = `
        <div class="message-avatar">
            <img src="assets/machinelens-favicon.png" alt="MachineLens">
        </div>

        <div class="message-content">
            <div class="message-name">MachineLens AI</div>

            <div class="message-bubble">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </div>
    `;

    messageList.appendChild(message);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById("typingIndicator");

    if (indicator) {
        indicator.remove();
    }
}

/* --------------------------------------------------
   SOURCES
-------------------------------------------------- */

function createSourcesHTML(sources) {
    if (!Array.isArray(sources) || sources.length === 0) {
        return "";
    }

    const uniqueSources = [];
    const seen = new Set();

    for (const source of sources) {
        const key = [
            source.document,
            source.page,
            source.machine
        ].join("|");

        if (!seen.has(key)) {
            seen.add(key);
            uniqueSources.push(source);
        }
    }

    const sourceItems = uniqueSources.map(source => `
        <div class="source-item">
            <span class="source-name">
                ${escapeHTML(source.document || "College document")}
                ${source.category
                    ? ` · ${escapeHTML(source.category)}`
                    : ""}
            </span>

            <span class="source-page">
                Page ${escapeHTML(source.page ?? "N/A")}
            </span>
        </div>
    `).join("");

    return `
        <div class="sources-box">
            <button
                class="sources-toggle"
                type="button"
                aria-expanded="false"
            >
                <span>▤ &nbsp; Sources (${uniqueSources.length})</span>
                <span class="source-arrow">⌄</span>
            </button>

            <div class="sources-content">
                ${sourceItems}
            </div>
        </div>
    `;
}

/* --------------------------------------------------
   MACHINE CHOICES
-------------------------------------------------- */

function createChoicesHTML(choices) {
    if (!Array.isArray(choices) || choices.length === 0) {
        return "";
    }

    const buttons = choices.map(machine => `
        <button
            class="machine-choice"
            type="button"
            data-machine-id="${escapeHTML(machine.id)}"
        >
            <span>${escapeHTML(machine.name)}</span>
            <span>→</span>
        </button>
    `).join("");

    return `
        <div class="clarification-box">
            <div class="clarification-title">
                Select your machine
            </div>

            ${buttons}
        </div>
    `;
}

/* --------------------------------------------------
   ASSISTANT RESPONSE
-------------------------------------------------- */

function addAssistantMessage(data) {
    const message = document.createElement("div");
    message.className = "message";

    const isGeneral = data.mode === "general_knowledge";

    let badgeHTML = "";

    if (data.mode === "project_information") {
        badgeHTML = `
            <span class="answer-badge document">
                ✓ VERIFIED PROJECT INFORMATION
            </span>
        `;
    } else if (data.mode === "college_documents") {
        badgeHTML = `
            <span class="answer-badge document">
                ▤ COLLEGE DOCUMENTATION
            </span>
        `;
    } else if (data.mode === "combined") {
        badgeHTML = `
            <span class="answer-badge document">
                ▤ DOCUMENTATION + GENERAL AI KNOWLEDGE
            </span>
        `;
    } else if (isGeneral) {
        badgeHTML = `
            <span class="answer-badge general">
                ✧ GENERAL AI KNOWLEDGE
            </span>
        `;
    }

    const machineHTML = data.machine
        ? `
            <span class="answer-machine">
                ${escapeHTML(data.machine.name)}
            </span>
        `
        : "";

    const noticeHTML = data.notice
        ? `
            <div class="answer-notice">
                ${escapeHTML(data.notice)}
            </div>
        `
        : "";

    const answerHTML = renderMarkdown(
        data.answer || "No answer was returned."
    );

    const sourcesHTML = createSourcesHTML(data.sources);
    const choicesHTML = createChoicesHTML(data.choices);

    message.innerHTML = `
        <div class="message-avatar">
            <img src="assets/machinelens-favicon.png" alt="MachineLens">
        </div>

        <div class="message-content">
            <div class="message-name">MachineLens AI</div>

            <div class="answer-meta">
                ${badgeHTML}
                ${machineHTML}
            </div>

            <div class="message-bubble">
                ${answerHTML}
                ${noticeHTML}
            </div>

            ${sourcesHTML}
            ${choicesHTML}
        </div>
    `;

    messageList.appendChild(message);
    scrollToBottom();
}

/* --------------------------------------------------
   GREETING HANDLER
   Greetings do not need document retrieval.
-------------------------------------------------- */

function getGreetingResponse(question) {
    const normalized = question
        .toLowerCase()
        .trim()
        .replace(/[.!?,]+$/g, "");

    const greetings = [
        "hi",
        "hello",
        "hey",
        "hii",
        "hiii",
        "good morning",
        "good afternoon",
        "good evening",
        "good night",
        "how are you",
        "what's up",
        "whats up"
    ];

    if (!greetings.includes(normalized)) {
        return null;
    }

    return {
        status: "success",
        answer:
            "Hello! 👋 Welcome to MachineLens AI.\n\n" +
            "I'm here to help you understand the machines in the " +
            "GCOERC mechanical workshop.\n\n" +
            "You can ask me about machine components, working principles, " +
            "technical specifications, maintenance and safety.\n\n" +
            "What would you like to learn today?"
    };
}

/* --------------------------------------------------
   MACHINE CONTEXT
-------------------------------------------------- */

const machineAliases = [
    "power hack saw machine",
    "power hack saw",
    "hack saw",
    "hacksaw",
    "lathe machine",
    "lathe",
    "vertical milling machine",
    "vertical milling",
    "milling machine",
    "radial drilling machine",
    "radial drilling",
    "surface grinder",
    "power saw 14",
    "power saw 12",
    "automatic drilling machine",
    "automatic drilling",
    "bench grinder",
    "manual drilling machine",
    "manual drilling",
    "shaper machine",
    "shaper"
];

function questionNamesMachine(question) {
    const normalized = question.toLowerCase();

    return machineAliases.some(alias =>
        normalized.includes(alias)
    );
}

function getSelectedMachineForQuestion(question) {
    if (questionNamesMachine(question)) {
        return null;
    }

    return currentMachine;
}

/* --------------------------------------------------
   API REQUEST
-------------------------------------------------- */

async function sendQuestion(question, selectedMachine = null) {
    if (isLoading) {
        return;
    }

    isLoading = true;
    updateSendButton();
    addTypingIndicator();

    try {
        const response = await fetch(`${API_BASE_URL}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question,
                selected_machine: selectedMachine
            })
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        removeTypingIndicator();

        if (!response.ok) {
            // Show the server's own explanation (quota, key, network ...).
            addAssistantMessage({
                answer: typeof data.detail === "string"
                    ? data.detail
                    : "Unable to get a response from the server."
            });
            return;
        }

        if (data.status === "clarification_required") {
            pendingQuestion = question;
        }

        if (data.status === "success" && data.machine) {
            currentMachine = data.machine.id;
            pendingQuestion = null;
        }

        if (
            data.status === "general_knowledge" ||
            data.status === "not_found" ||
            data.status === "invalid_machine"
        ) {
            pendingQuestion = null;
        }

        addAssistantMessage(data);

    } catch (error) {
        removeTypingIndicator();

        addAssistantMessage({
            answer:
                "I could not connect to the MachineLens backend.\n\n" +
                "Please check that the FastAPI server is running and try again."
        });

        console.error("MachineLens API Error:", error);
        checkBackendConnection();

    } finally {
        isLoading = false;
        updateSendButton();
        scrollToBottom();
    }
}

/* --------------------------------------------------
   SEND MESSAGE
-------------------------------------------------- */

function handleSendMessage() {
    const question = messageInput.value.trim();

    if (!question || isLoading) {
        return;
    }

    addUserMessage(question);

    messageInput.value = "";
    messageInput.style.height = "auto";
    updateSendButton();

    // Handle greetings locally instead of querying the RAG system.
    const greetingResponse = getGreetingResponse(question);

    if (greetingResponse) {
        addAssistantMessage(greetingResponse);
        return;
    }

    const selectedMachine =
        getSelectedMachineForQuestion(question);

    sendQuestion(question, selectedMachine);
}

sendButton.addEventListener("click", handleSendMessage);

messageInput.addEventListener("input", resizeInput);

messageInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        handleSendMessage();
    }
});

/* --------------------------------------------------
   SUGGESTED QUESTIONS
-------------------------------------------------- */

document.querySelectorAll(".suggestion-card").forEach(button => {
    button.addEventListener("click", () => {
        if (isLoading) {
            return;
        }

        messageInput.value = button.dataset.question;
        updateSendButton();
        handleSendMessage();
    });
});

/* --------------------------------------------------
   SOURCE EXPANSION AND MACHINE SELECTION
-------------------------------------------------- */

messageList.addEventListener("click", event => {
    const toggle = event.target.closest(".sources-toggle");

    if (toggle) {
        const box = toggle.closest(".sources-box");

        box.classList.toggle("open");

        const isOpen = box.classList.contains("open");

        toggle.setAttribute("aria-expanded", String(isOpen));

        const arrow = toggle.querySelector(".source-arrow");
        arrow.textContent = isOpen ? "⌃" : "⌄";

        return;
    }

    const machineButton = event.target.closest(".machine-choice");

    if (machineButton) {
        if (!pendingQuestion || isLoading) {
            return;
        }

        const machineId = machineButton.dataset.machineId;
        const originalQuestion = pendingQuestion;

        const machineName =
            machineButton.querySelector("span:first-child").textContent;

        pendingQuestion = null;
        currentMachine = machineId;

        addUserMessage(`Machine selected: ${machineName}`);

        sendQuestion(originalQuestion, machineId);
    }
});

/* --------------------------------------------------
   NEW CHAT
-------------------------------------------------- */

newChatButton.addEventListener("click", () => {
    if (isLoading) {
        return;
    }

    messageList.innerHTML = "";
    welcomeScreen.style.display = "block";

    pendingQuestion = null;
    currentMachine = new URLSearchParams(window.location.search).get("machine") && MACHINE_LABELS[new URLSearchParams(window.location.search).get("machine")]
        ? new URLSearchParams(window.location.search).get("machine")
        : null;

    messageInput.value = "";
    messageInput.style.height = "auto";

    updateSendButton();
    messageInput.focus();

    scrollToBottom();
});

/* --------------------------------------------------
   INITIALIZATION
-------------------------------------------------- */

/* --------------------------------------------------
   OPENED FROM A MACHINE WEBSITE
   The floating agent button opens this page as
   assistant.html?machine=<id>&back=<page the student came from>
-------------------------------------------------- */

const MACHINE_LABELS = {
    lathe: "Lathe Machine",
    vertical_milling: "Vertical Milling Machine",
    radial_drilling: "Radial Drilling Machine",
    surface_grinder: "Surface Grinder",
    power_saw_14: "Power Hack Saw Machine",
    automatic_drilling: "Automatic Drilling Machine",
    shaper: "Shaper Machine"
};

(function applyLaunchContext() {
    const params = new URLSearchParams(window.location.search);
    const machine = params.get("machine");
    const back = params.get("back");

    if (machine && MACHINE_LABELS[machine]) {
        currentMachine = machine;

        const chip = document.getElementById("machineContext");
        if (chip) {
            chip.querySelector("b").textContent = MACHINE_LABELS[machine];
            chip.hidden = false;
        }

        messageInput.placeholder =
            "Ask anything about the " + MACHINE_LABELS[machine] + "...";
    }

    const backLink = document.getElementById("backButton");
    if (backLink && back && /^https?:\/\//i.test(back)) {
        backLink.href = back;
        backLink.hidden = false;
    }
})();

checkBackendConnection();
setInterval(checkBackendConnection, 30000);
updateSendButton();
