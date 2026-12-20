
import { useState, useRef, useEffect } from "react";
import {
  BrainCircuit, Send, Bot, User, Sparkles,
  Trash2, Package, Heart, Building2, Truck,
  QrCode, Languages, Copy, Check, ArrowRight,
  MessageCircle, RefreshCw
} from "lucide-react";
import "./AIAssistant.css";

// --------------------------------------
// QUICK QUESTIONS
// --------------------------------------

const suggestions = [
  { icon: Heart, text: "Show donation insights" },
  { icon: Package, text: "Check inventory status" },
  { icon: Building2, text: "Show shelter availability" },
  { icon: Package, text: "Which items need restocking?" },
  { icon: Truck, text: "How does delivery tracking work?" },
  { icon: Sparkles, text: "Give me a project summary" }
];

const CHAT_KEY = "blanketRunAIChat";

// --------------------------------------
// LOCAL STORAGE HELPERS
// --------------------------------------

function readStorage(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getProjectData() {
  return {
    donations: readStorage("blanketRunDonations"),
    inventory: readStorage("blanketRunInventory"),
    shelters: readStorage("blanketRunShelters")
  };
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

function getTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function createMessage(sender, text) {
  return {
    id: `${Date.now()}-${Math.random()}`,
    sender,
    text,
    time: getTime()
  };
}

// --------------------------------------
// DATA ANALYSIS
// --------------------------------------

function analyzeData() {
  const { donations, inventory, shelters } = getProjectData();

  const totalDonations = donations.length;

  const donationQuantity = donations.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const distributedDonations = donations.filter(
    item => String(item.status || "").toLowerCase() === "distributed"
  );

  const distributedQuantity = distributedDonations.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const pendingDonations = donations.filter(
    item => String(item.status || "").toLowerCase() === "pending"
  );

  const totalUnits = inventory.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  );

  const lowStockItems = inventory.filter(item => {
    const quantity = Number(item.quantity) || 0;
    const minimum = Number(item.minStock) || 0;

    return quantity > 0 && quantity <= minimum;
  });

  const outOfStockItems = inventory.filter(
    item => (Number(item.quantity) || 0) === 0
  );

  const totalCapacity = shelters.reduce(
    (sum, item) => sum + (Number(item.capacity) || 0),
    0
  );

  const totalOccupied = shelters.reduce(
    (sum, item) => sum + (Number(item.occupied) || 0),
    0
  );

  const availableBeds = shelters.reduce(
    (sum, item) =>
      sum + Math.max(
        0,
        (Number(item.capacity) || 0) -
        (Number(item.occupied) || 0)
      ),
    0
  );

  const openShelters = shelters.filter(
    item => item.status === "Open"
  );

  const closedShelters = shelters.filter(
    item => item.status === "Closed"
  );

  const fullShelters = shelters.filter(
    item =>
      item.status !== "Closed" &&
      Number(item.capacity) > 0 &&
      Number(item.occupied) >= Number(item.capacity)
  );

  return {
    donations,
    inventory,
    shelters,
    totalDonations,
    donationQuantity,
    distributedQuantity,
    pendingDonations,
    totalUnits,
    lowStockItems,
    outOfStockItems,
    totalCapacity,
    totalOccupied,
    availableBeds,
    openShelters,
    closedShelters,
    fullShelters
  };
}

// --------------------------------------
// SMART RESPONSE ENGINE
// --------------------------------------

function getAnswer(question, language) {
  const q = question.toLowerCase().trim();
  const data = analyzeData();

  const hi = language === "Hindi";

  const donationWords = [
    "donation", "donations", "donate", "donor",
    "contribute", "distributed", "pending donation"
  ];

  const inventoryWords = [
    "inventory", "stock", "supplies", "restock",
    "restocking", "out of stock", "low stock",
    "available items", "products"
  ];

  const shelterWords = [
    "shelter", "shelters", "beds",
    "occupancy", "capacity", "accommodation"
  ];

  const isDonation = donationWords.some(word => q.includes(word));
  const isInventory = inventoryWords.some(word => q.includes(word));
  const isShelter = shelterWords.some(word => q.includes(word));

  // GREETING
  if (
    ["hello", "hi", "hey", "namaste", "good morning",
      "good evening", "good afternoon"].some(word => q.includes(word))
  ) {
    return hi
      ? "Namaste! 👋 Main Blanket Run Smart Assistant hoon. Main aapke saved donations, inventory aur shelters ka analysis kar sakta hoon. Aap kya jaanna chahenge?"
      : "Hello! 👋 I'm Blanket Run Smart Assistant. I can analyze your saved donations, inventory and shelter records. What would you like to know?";
  }

  // THANK YOU
  if (q.includes("thank") || q.includes("thanks")) {
    return hi
      ? "Aapka swagat hai! 😊 Blanket Run ke winter relief mission mein help karke khushi hui!"
      : "You're welcome! 😊 Happy to help with the Blanket Run winter relief mission!";
  }

  // HELP
  if (
    q.includes("what can you do") ||
    q.includes("help me") ||
    q === "help" ||
    q.includes("features")
  ) {
    return hi
      ? "✨ Main aapki in topics mein help kar sakta hoon:\n\n• Donation statistics\n• Pending aur distributed donations\n• Inventory aur stock analysis\n• Low-stock alerts\n• Restocking suggestions\n• Shelter occupancy aur available beds\n• QR verification guidance\n• Delivery tracking guidance\n• Project summary\n\nAap koi bhi question pooch sakte hain!"
      : "✨ I can help you with:\n\n• Donation statistics\n• Pending and distributed donations\n• Inventory and stock analysis\n• Low-stock alerts\n• Restocking suggestions\n• Shelter occupancy and available beds\n• QR verification guidance\n• Delivery tracking guidance\n• Project summary\n\nAsk me anything about these topics!";
  }

  // DONATION INSIGHTS
  if (isDonation) {
    if (data.donations.length === 0) {
      return hi
        ? "❤️ Abhi Donations module mein koi saved donation record nahi mila. Pehle Donations page par donation add karein, phir main uska analysis kar sakta hoon."
        : "❤️ No saved donation records were found. Add donations in the Donations module and I'll analyze them for you.";
    }

    const statusSummary = {};

    data.donations.forEach(item => {
      const status = item.status || "Unknown";
      statusSummary[status] = (statusSummary[status] || 0) + 1;
    });

    const statusText = Object.entries(statusSummary)
      .map(([status, count]) => `• ${status}: ${count}`)
      .join("\n");

    return hi
      ? `❤️ DONATION REPORT\n\nTotal donation records: ${formatNumber(data.totalDonations)}\nTotal donated quantity: ${formatNumber(data.donationQuantity)}\nDistributed quantity: ${formatNumber(data.distributedQuantity)}\nPending records: ${formatNumber(data.pendingDonations.length)}\n\nSTATUS BREAKDOWN\n${statusText}\n\nSuggestion: Pending donations ko verify aur process karein, taaki relief supplies timely distribute ho sakein.`
      : `❤️ DONATION REPORT\n\nTotal donation records: ${formatNumber(data.totalDonations)}\nTotal donated quantity: ${formatNumber(data.donationQuantity)}\nDistributed quantity: ${formatNumber(data.distributedQuantity)}\nPending records: ${formatNumber(data.pendingDonations.length)}\n\nSTATUS BREAKDOWN\n${statusText}\n\nSuggestion: Review pending donations and process them to support timely relief distribution.`;
  }

  // INVENTORY INSIGHTS
  if (isInventory) {
    if (data.inventory.length === 0) {
      return hi
        ? "📦 Abhi Inventory module mein koi saved item nahi mila. Pehle Inventory page par items add karein."
        : "📦 No saved inventory items found. Add items in the Inventory module first.";
    }

    const lowNames = data.lowStockItems.length
      ? data.lowStockItems.map(item =>
          `• ${item.name}: ${item.quantity} ${item.unit || "units"} (Minimum: ${item.minStock})`
        ).join("\n")
      : "• No low-stock items.";

    const outNames = data.outOfStockItems.length
      ? data.outOfStockItems.map(item =>
          `• ${item.name} (${item.category || "Other"})`
        ).join("\n")
      : "• No out-of-stock items.";

    return hi
      ? `📦 INVENTORY REPORT\n\nTotal products: ${formatNumber(data.inventory.length)}\nTotal stock units: ${formatNumber(data.totalUnits)}\nLow-stock items: ${formatNumber(data.lowStockItems.length)}\nOut-of-stock items: ${formatNumber(data.outOfStockItems.length)}\n\nLOW STOCK ITEMS\n${lowNames}\n\nOUT OF STOCK ITEMS\n${outNames}\n\nSuggestion: Low-stock aur out-of-stock items ko priority par restock karein.`
      : `📦 INVENTORY REPORT\n\nTotal products: ${formatNumber(data.inventory.length)}\nTotal stock units: ${formatNumber(data.totalUnits)}\nLow-stock items: ${formatNumber(data.lowStockItems.length)}\nOut-of-stock items: ${formatNumber(data.outOfStockItems.length)}\n\nLOW STOCK ITEMS\n${lowNames}\n\nOUT OF STOCK ITEMS\n${outNames}\n\nSuggestion: Prioritize restocking low-stock and out-of-stock items.`;
  }

  // SHELTER INSIGHTS
  if (isShelter) {
    if (data.shelters.length === 0) {
      return hi
        ? "🏠 Abhi Shelters module mein koi saved shelter nahi mila. Pehle Shelters page par shelter add karein."
        : "🏠 No saved shelter records found. Add shelters in the Shelters module first.";
    }

    const occupancy = data.totalCapacity
      ? Math.round(data.totalOccupied / data.totalCapacity * 100)
      : 0;

    const fullNames = data.fullShelters.length
      ? data.fullShelters.map(s => `• ${s.name}`).join("\n")
      : "• No full shelters.";

    return hi
      ? `🏠 SHELTER REPORT\n\nTotal shelters: ${formatNumber(data.shelters.length)}\nOpen shelters: ${formatNumber(data.openShelters.length)}\nClosed shelters: ${formatNumber(data.closedShelters.length)}\nTotal capacity: ${formatNumber(data.totalCapacity)} beds\nOccupied beds: ${formatNumber(data.totalOccupied)}\nAvailable beds: ${formatNumber(data.availableBeds)}\nOverall occupancy: ${occupancy}%\n\nFULL SHELTERS\n${fullNames}\n\nSuggestion: Available beds aur shelter status check karke relief distribution plan karein.`
      : `🏠 SHELTER REPORT\n\nTotal shelters: ${formatNumber(data.shelters.length)}\nOpen shelters: ${formatNumber(data.openShelters.length)}\nClosed shelters: ${formatNumber(data.closedShelters.length)}\nTotal capacity: ${formatNumber(data.totalCapacity)} beds\nOccupied beds: ${formatNumber(data.totalOccupied)}\nAvailable beds: ${formatNumber(data.availableBeds)}\nOverall occupancy: ${occupancy}%\n\nFULL SHELTERS\n${fullNames}\n\nSuggestion: Use available bed capacity and shelter status to plan relief distribution.`;
  }

  // PROJECT SUMMARY
  if (
    q.includes("summary") ||
    q.includes("project") ||
    q.includes("about") ||
    q.includes("blanket run")
  ) {
    return hi
      ? `🌟 BLANKET RUN PROJECT SUMMARY\n\nBlanket Run ek winter relief management platform hai jo donations, inventory, shelters, volunteers aur delivery tracking ko organize karta hai.\n\nYOUR CURRENT SAVED DATA\n\n• Donation records: ${formatNumber(data.totalDonations)}\n• Inventory products: ${formatNumber(data.inventory.length)}\n• Total stock units: ${formatNumber(data.totalUnits)}\n• Registered shelters: ${formatNumber(data.shelters.length)}\n• Available shelter beds: ${formatNumber(data.availableBeds)}\n\nGoal: Winter relief operations ko organized, efficient aur transparent banana.`
      : `🌟 BLANKET RUN PROJECT SUMMARY\n\nBlanket Run is a winter relief management platform designed to organize donations, inventory, shelters, volunteers and delivery tracking.\n\nYOUR CURRENT SAVED DATA\n\n• Donation records: ${formatNumber(data.totalDonations)}\n• Inventory products: ${formatNumber(data.inventory.length)}\n• Total stock units: ${formatNumber(data.totalUnits)}\n• Registered shelters: ${formatNumber(data.shelters.length)}\n• Available shelter beds: ${formatNumber(data.availableBeds)}\n\nGoal: Make winter relief operations organized, efficient and transparent.`;
  }

  // RESTOCK SUGGESTIONS
  if (
    q.includes("restock") ||
    q.includes("restocking") ||
    q.includes("reorder") ||
    q.includes("shortage")
  ) {
    if (data.inventory.length === 0) {
      return hi
        ? "📦 Restocking suggestion dene ke liye pehle Inventory module mein items add karein."
        : "📦 Add inventory items first so I can provide restocking suggestions.";
    }

    const needsRestock = data.inventory.filter(
      item =>
        (Number(item.quantity) || 0) <=
        (Number(item.minStock) || 0)
    );

    if (needsRestock.length === 0) {
      return hi
        ? "✅ Achhi baat hai! Abhi kisi inventory item ka stock minimum level se neeche nahi hai."
        : "✅ Good news! No inventory items are currently at or below their minimum stock level.";
    }

    const list = needsRestock.map(item => {
      const quantity = Number(item.quantity) || 0;
      const minimum = Number(item.minStock) || 0;
      const needed = Math.max(0, minimum - quantity);

      return `• ${item.name}: Current ${quantity} ${item.unit || "units"}, Minimum ${minimum}, Additional quantity to reach minimum: ${needed}`;
    }).join("\n");

    return hi
      ? `⚠️ RESTOCKING SUGGESTIONS\n\n${list}\n\nIn items ko priority par review karein. Ye quantity minimum stock level tak pahunchne ke liye calculated hai, demand forecast nahi.`
      : `⚠️ RESTOCKING SUGGESTIONS\n\n${list}\n\nReview these items as a priority. The suggested additional quantity only reaches the minimum stock level; it is not a demand forecast.`;
  }

  // QR TRACKING
  if (
    q.includes("qr") ||
    q.includes("scan") ||
    q.includes("verification")
  ) {
    return hi
      ? "📱 QR Tracking module mein generated QR code scan karke delivery verify kar sakte hain. Isse valid, duplicate aur invalid verification results check karne mein help milti hai."
      : "📱 The QR Tracking module lets you scan generated QR codes and verify deliveries. It helps identify valid, duplicate and invalid verification results.";
  }

  // DELIVERY
  if (
    q.includes("delivery") ||
    q.includes("tracking") ||
    q.includes("shipment")
  ) {
    return hi
      ? "🚚 Blanket Run mein QR Tracking module delivery verification aur tracking ke liye use hota hai. Latest delivery status dekhne ke liye QR Tracking page open karein."
      : "🚚 Blanket Run uses the QR Tracking module for delivery verification and tracking. Open the QR Tracking page to check the latest delivery information.";
  }

  // WEATHER
  if (
    q.includes("weather") ||
    q.includes("temperature") ||
    q.includes("cold") ||
    q.includes("winter")
  ) {
    return hi
      ? "❄️ Weather Alerts module mein available weather conditions aur cold-weather alerts check karein. Main yahan se live weather fetch nahi karta, lekin aapko relief planning mein guidance de sakta hoon."
      : "❄️ Check the Weather Alerts module for available weather conditions and cold-weather alerts. I don't fetch live weather here, but I can help with relief planning.";
  }

  // VOLUNTEERS
  if (
    q.includes("volunteer") ||
    q.includes("team member")
  ) {
    return hi
      ? "🙋 Volunteers module se volunteer records aur relief activity coordination manage kar sakte hain. Wahan latest volunteer details check karein."
      : "🙋 The Volunteers module helps manage volunteer records and coordinate relief activities. Check that module for the latest volunteer details.";
  }

  // GENERAL DATA QUESTION
  if (
    q.includes("report") ||
    q.includes("statistics") ||
    q.includes("insights") ||
    q.includes("dashboard") ||
    q.includes("overall")
  ) {
    return hi
      ? `📊 BLANKET RUN OVERVIEW\n\nDonations: ${data.totalDonations} records\nInventory: ${data.inventory.length} products\nStock units: ${data.totalUnits}\nLow-stock items: ${data.lowStockItems.length}\nShelters: ${data.shelters.length}\nAvailable beds: ${data.availableBeds}\n\nAap detailed report ke liye donations, inventory ya shelters ke baare mein pooch sakte hain.`
      : `📊 BLANKET RUN OVERVIEW\n\nDonations: ${data.totalDonations} records\nInventory: ${data.inventory.length} products\nStock units: ${data.totalUnits}\nLow-stock items: ${data.lowStockItems.length}\nShelters: ${data.shelters.length}\nAvailable beds: ${data.availableBeds}\n\nAsk me about donations, inventory or shelters for a detailed report.`;
  }

  // FALLBACK
  return hi
    ? "Main aapki help kar sakta hoon! 😊 Aap donations, inventory, low stock, restocking, shelters, available beds, QR tracking, weather ya project summary ke baare mein pooch sakte hain."
    : "I'm here to help! 😊 Try asking about donations, inventory, low stock, restocking, shelters, available beds, QR tracking, weather or the project summary.";
}

// --------------------------------------
// MAIN COMPONENT
// --------------------------------------

export default function AIAssistant() {
  const [language, setLanguage] = useState("English");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);

  const [messages, setMessages] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHAT_KEY));
      if (Array.isArray(saved) && saved.length > 0) {
        return saved;
      }
    } catch {
      // Start a fresh conversation if saved data is invalid.
    }

    return [
      createMessage(
        "bot",
        "Hello! 👋 I'm Blanket Run Smart Assistant.\n\nI can analyze your saved donations, inventory and shelter records and provide useful suggestions.\n\nHow can I help you today?"
      )
    ];
  });

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // SAVE CHAT HISTORY
  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
    } catch (error) {
      console.error("Unable to save chat history:", error);
    }
  }, [messages]);

  // AUTO SCROLL
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  // SEND MESSAGE
  const sendMessage = (text = message) => {
    const question = text.trim();

    if (!question || loading) return;

    const userMessage = createMessage("user", question);

    setMessages(prev => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    // Local smart response processing
    setTimeout(() => {
      const answer = getAnswer(question, language);

      const botMessage = createMessage("bot", answer);

      setMessages(prev => [...prev, botMessage]);
      setLoading(false);
    }, 650);
  };

  // CLEAR CHAT
  const clearChat = () => {
    if (loading) return;

    const welcomeMessage = createMessage(
      "bot",
      language === "Hindi"
        ? "Namaste! 👋 Nayi conversation shuru karte hain. Main aapke project data ka analysis karne ke liye ready hoon."
        : "Hello! 👋 Let's start a fresh conversation. I'm ready to analyze your project data."
    );

    setMessages([welcomeMessage]);
  };

  // COPY MESSAGE
  const copyMessage = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      alert("Unable to copy this message.");
    }
  };

  // REFRESH DATA INSIGHTS
  const refreshInsights = () => {
    if (loading) return;

    const data = analyzeData();

    const report = language === "Hindi"
      ? `🔄 DATA REFRESH COMPLETE\n\nDonations: ${data.totalDonations}\nInventory products: ${data.inventory.length}\nStock units: ${data.totalUnits}\nLow-stock items: ${data.lowStockItems.length}\nShelters: ${data.shelters.length}\nAvailable beds: ${data.availableBeds}\n\nLatest saved project data successfully read kiya gaya hai.`
      : `🔄 DATA REFRESH COMPLETE\n\nDonations: ${data.totalDonations}\nInventory products: ${data.inventory.length}\nStock units: ${data.totalUnits}\nLow-stock items: ${data.lowStockItems.length}\nShelters: ${data.shelters.length}\nAvailable beds: ${data.availableBeds}\n\nLatest saved project data has been successfully read.`;

    setMessages(prev => [
      ...prev,
      createMessage("bot", report)
    ]);
  };

  return (
    <div className="ai-page">

      {/* PAGE HEADER */}
      <div className="ai-heading">
        <div>
          <span className="ai-eyebrow">
            <Sparkles size={14} /> INTELLIGENT RELIEF SUPPORT
          </span>
          <h1>AI Assistant</h1>
          <p>Your smart companion for managing winter relief operations.</p>
        </div>

        <div className="ai-heading-icon">
          <BrainCircuit size={30} />
        </div>
      </div>

      <div className="ai-layout">

        {/* LEFT PANEL */}
        <aside className="ai-info-panel">

          <div className="ai-profile-card">
            <div className="ai-avatar-large">
              <BrainCircuit size={30} />
              <span />
            </div>

            <h3>Blanket Run Assistant</h3>
            <p>
              <span className="ai-online-dot" />
              Online Assistant
            </p>

            <div className="ai-profile-description">
              Smart local support for winter relief management and project data analysis.
            </div>
          </div>

          <div className="ai-capabilities">
            <h4>WHAT I CAN HELP WITH</h4>

            {[
              [Heart, "Donation Insights"],
              [Package, "Inventory Analysis"],
              [Building2, "Shelter Assistance"],
              [Truck, "Delivery Guidance"],
              [QrCode, "QR Verification"],
              [RefreshCw, "Live Saved Data"]
            ].map(([Icon, label]) => (
              <div className="ai-capability" key={label}>
                <span><Icon size={17} /></span>
                {label}
                <Check size={15} className="ai-cap-check" />
              </div>
            ))}
          </div>

          <div className="ai-tip">
            <Sparkles size={18} />
            <div>
              <strong>Smart Tip</strong>
              <p>
                Ask about low stock, donation reports or available shelter beds.
              </p>
            </div>
          </div>

        </aside>

        {/* CHAT PANEL */}
        <section className="ai-chat-panel">

          {/* CHAT HEADER */}
          <div className="ai-chat-header">
            <div className="ai-chat-header-left">
              <div className="ai-header-avatar">
                <Bot size={21} />
              </div>

              <div>
                <strong>Smart Support Chat</strong>
                <span><i /> Ready to assist</span>
              </div>
            </div>

            <div className="ai-chat-actions">

              <button
                title="Refresh project data"
                onClick={refreshInsights}
                disabled={loading}
              >
                <RefreshCw size={16} />
              </button>

              <button
                title="Change language"
                onClick={() => setLanguage(prev =>
                  prev === "English" ? "Hindi" : "English"
                )}
              >
                <Languages size={17} />
                {language}
              </button>

              <button
                title="Clear conversation"
                onClick={clearChat}
                disabled={loading}
              >
                <Trash2 size={17} />
              </button>

            </div>
          </div>

          {/* MESSAGES */}
          <div className="ai-messages">

            {messages.map(item => (
              <div
                key={item.id}
                className={`ai-message-row ${item.sender}`}
              >
                <div className="ai-message-avatar">
                  {item.sender === "bot"
                    ? <Bot size={17} />
                    : <User size={17} />}
                </div>

                <div className="ai-message-content">
                  <div className="ai-message-name">
                    {item.sender === "bot"
                      ? "Blanket Run Assistant"
                      : "You"}
                  </div>

                  <div className="ai-message-bubble">
                    {item.text}
                  </div>

                  <div className="ai-message-footer">
                    <span>{item.time}</span>

                    {item.sender === "bot" && (
                      <button
                        onClick={() => copyMessage(item.text, item.id)}
                        title="Copy response"
                      >
                        {copied === item.id
                          ? <Check size={14} />
                          : <Copy size={14} />}
                        {copied === item.id ? "Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* TYPING INDICATOR */}
            {loading && (
              <div className="ai-message-row bot">
                <div className="ai-message-avatar">
                  <Bot size={17} />
                </div>

                <div className="ai-message-content">
                  <div className="ai-message-name">
                    Blanket Run Assistant
                  </div>

                  <div className="ai-typing">
                    <span /><span /><span />
                    <small>Analyzing project data...</small>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* QUICK SUGGESTIONS */}
          {messages.length <= 1 && (
            <div className="ai-suggestions">
              <div className="ai-suggestion-title">
                <Sparkles size={15} />
                Try asking me
              </div>

              <div className="ai-suggestion-grid">
                {suggestions.map(({ icon: Icon, text }) => (
                  <button
                    key={text}
                    onClick={() => sendMessage(text)}
                    disabled={loading}
                  >
                    <Icon size={16} />
                    <span>{text}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT AREA */}
          <div className="ai-input-area">
            <div className="ai-input-box">
              <input
                ref={inputRef}
                type="text"
                placeholder={
                  language === "Hindi"
                    ? "Apna sawal yahan likhein..."
                    : "Ask anything about Blanket Run..."
                }
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />

              <button
                className="ai-send-button"
                onClick={() => sendMessage()}
                disabled={!message.trim() || loading}
                title="Send message"
              >
                <Send size={18} />
              </button>
            </div>

            <p className="ai-disclaimer">
              <Sparkles size={12} />
              Smart local assistant · Uses saved project data · No external AI API
            </p>
          </div>

        </section>
      </div>
    </div>
  );
}
