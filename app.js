const STORAGE_KEY = "mini_ai_frontend_helper_profile_v1";
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80";

const DEFAULT_STATE = {
  userName: "Alex",
  userRole: "Frontend Developer",
  topicFocus: "Developer Portfolio",
  cardTitle: "Smart Component Blueprint",
  cardBody:
    "Structured layout copy tailored to your focus area, ready to adapt into production HTML, CSS, or React components.",
  cardImage: DEFAULT_IMAGE,
  sourceLabel: "Source: Built-in AI Template",
  tags: ["Responsive", "Bootstrap 5", "Customizable"]
};

const els = {
  form: document.getElementById("helperForm"),
  userName: document.getElementById("userName"),
  userRole: document.getElementById("userRole"),
  topicFocus: document.getElementById("topicFocus"),
  openaiKey: document.getElementById("openaiKey"),
  generateImageToggle: document.getElementById("generateImageToggle"),
  generateBtn: document.getElementById("generateBtn"),
  resetDemoBtn: document.getElementById("resetDemoBtn"),
  statusMessage: document.getElementById("statusMessage"),
  navBrandText: document.getElementById("navBrandText"),
  userPill: document.getElementById("userPill"),
  heroBadge: document.getElementById("heroBadge"),
  heroTitle: document.getElementById("heroTitle"),
  heroSubtitle: document.getElementById("heroSubtitle"),
  profileGreeting: document.getElementById("profileGreeting"),
  profileSummary: document.getElementById("profileSummary"),
  activePromptPreview: document.getElementById("activePromptPreview"),
  cardImage: document.getElementById("cardImage"),
  cardBadge: document.getElementById("cardBadge"),
  cardSourceLabel: document.getElementById("cardSourceLabel"),
  cardTitle: document.getElementById("cardTitle"),
  cardBody: document.getElementById("cardBody"),
  cardTags: document.getElementById("cardTags")
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : { ...DEFAULT_STATE };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function renderState(state) {
  els.userName.value = state.userName;
  els.userRole.value = state.userRole;
  els.topicFocus.value = state.topicFocus;

  els.navBrandText.textContent = `${state.topicFocus} AI`;
  els.userPill.textContent = `${state.userName} • ${state.userRole}`;
  els.heroBadge.textContent = `Tailored for ${state.userRole}`;
  els.heroTitle.textContent = `${state.topicFocus} components, built with AI speed.`;
  els.heroSubtitle.textContent = `Hey ${state.userName}, generate clean UI copy, customize personalized sections, and ship responsive layouts faster.`;

  els.profileGreeting.textContent = `Welcome, ${state.userName}`;
  els.profileSummary.textContent = `Role: ${state.userRole} • Focus: ${state.topicFocus}`;
  els.activePromptPreview.textContent = `Create a ${state.topicFocus} UI card and hero section for a ${state.userRole}.`;

  els.cardBadge.textContent = `For ${state.userName} (${state.userRole})`;
  els.cardSourceLabel.textContent = state.sourceLabel;
  els.cardTitle.textContent = state.cardTitle;
  els.cardBody.textContent = state.cardBody;
  els.cardImage.src = state.cardImage || DEFAULT_IMAGE;
  els.cardImage.alt = `${state.cardTitle} visual`;

  els.cardTags.innerHTML = "";
  (state.tags || DEFAULT_STATE.tags).forEach((tag) => {
    const span = document.createElement("span");
    span.className = "badge bg-light text-dark border";
    span.textContent = tag;
    els.cardTags.appendChild(span);
  });
}

function buildLocalPersonalizedContent(userName, userRole, topicFocus) {
  return {
    cardTitle: `${topicFocus} — ${userRole} Edition`,
    cardBody: `${userName}, this generated component highlights key workflows for ${topicFocus.toLowerCase()} with clean hierarchy, accessible contrast, and responsive Bootstrap grid spacing.`,
    sourceLabel: "Source: Personalized Local AI Helper",
    tags: [userRole, topicFocus, "Personalized"]
  };
}

async function generateWithOpenAI(apiKey, userName, userRole, topicFocus, includeImage) {
  const textPrompt = `Write a concise JSON object with keys "cardTitle" (max 6 words), "cardBody" (2 crisp sentences), and "tags" (array of 3 short strings) for a ${userRole} named ${userName} building a ${topicFocus}. Return valid JSON only.`;

  const chatRes = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are a helpful frontend UI copy assistant." },
        { role: "user", content: textPrompt }
      ]
    })
  });

  if (!chatRes.ok) {
    const errText = await chatRes.text();
    throw new Error(`OpenAI text error (${chatRes.status}): ${errText}`);
  }

  const chatData = await chatRes.json();
  const rawContent = chatData.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(rawContent);

  let imageUrl = DEFAULT_IMAGE;
  if (includeImage) {
    const imgRes = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "dall-e-3",
        prompt: `Clean, modern editorial UI illustration representing ${topicFocus} for a ${userRole}, soft lighting, minimal aesthetic, no text clutter`,
        n: 1,
        size: "1024x1024"
      })
    });

    if (!imgRes.ok) {
      const imgErr = await imgRes.text();
      throw new Error(`DALL·E error (${imgRes.status}): ${imgErr}`);
    }

    const imgData = await imgRes.json();
    if (imgData.data?.[0]?.url) {
      imageUrl = imgData.data[0].url;
    }
  }

  return {
    cardTitle: parsed.cardTitle || `${topicFocus} Assistant`,
    cardBody:
      parsed.cardBody ||
      `Generated for ${userName} (${userRole}) focusing on ${topicFocus}.`,
    cardImage: imageUrl,
    sourceLabel: includeImage
      ? "Source: OpenAI GPT + DALL·E 3"
      : "Source: OpenAI GPT API",
    tags: Array.isArray(parsed.tags) && parsed.tags.length > 0
      ? parsed.tags.slice(0, 3)
      : [userRole, "OpenAI", topicFocus]
  };
}

let currentState = loadState();
renderState(currentState);

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const userName = els.userName.value.trim() || "Creator";
  const userRole = els.userRole.value;
  const topicFocus = els.topicFocus.value.trim() || "Web Project";
  const apiKey = els.openaiKey.value.trim();
  const includeImage = els.generateImageToggle.checked;

  els.generateBtn.disabled = true;
  els.statusMessage.textContent = apiKey
    ? "Generating with OpenAI..."
    : "Updating personalized layout...";

  try {
    if (apiKey) {
      const aiResult = await generateWithOpenAI(
        apiKey,
        userName,
        userRole,
        topicFocus,
        includeImage
      );
      currentState = {
        ...currentState,
        userName,
        userRole,
        topicFocus,
        ...aiResult
      };
      els.statusMessage.textContent = "Updated with live OpenAI output.";
    } else {
      const localResult = buildLocalPersonalizedContent(userName, userRole, topicFocus);
      currentState = {
        ...currentState,
        userName,
        userRole,
        topicFocus,
        ...localResult,
        cardImage: currentState.cardImage || DEFAULT_IMAGE
      };
      els.statusMessage.textContent =
        "Personalized and saved locally (add an API key for live OpenAI/DALL·E).";
    }

    saveState(currentState);
    renderState(currentState);
  } catch (err) {
    const fallback = buildLocalPersonalizedContent(userName, userRole, topicFocus);
    currentState = {
      ...currentState,
      userName,
      userRole,
      topicFocus,
      ...fallback,
      sourceLabel: "Source: Fallback Template (API error)"
    };
    saveState(currentState);
    renderState(currentState);
    els.statusMessage.textContent = `Fell back to local template: ${err.message}`;
  } finally {
    els.generateBtn.disabled = false;
  }
});

els.resetDemoBtn.addEventListener("click", () => {
  currentState = { ...DEFAULT_STATE };
  saveState(currentState);
  renderState(currentState);
  els.statusMessage.textContent = "Reset to default state.";
});