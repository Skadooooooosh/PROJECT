import { useState, useEffect } from "react";
import ExchangeForm  from "./components/ExchangeForm";
import FindMatch     from "./components/FindMatch";
import MatchingTab   from "./components/MatchingTab";
import "./App.css";
function App() {
  const [activeTab, setActiveTab] = useState("post");
  const [myRequest, setMyRequest] = useState(() => {
    try {
      const saved = sessionStorage.getItem("vit_my_request");
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  useEffect(() => {
    if (myRequest) {
      sessionStorage.setItem("vit_my_request", JSON.stringify(myRequest));
    } else {
      sessionStorage.removeItem("vit_my_request");
    }
  }, [myRequest]);
  const handleSubmitted = (request) => {
    setMyRequest(request);
    setActiveTab("matching");
  };
  const handleWithdraw = () => {
    setMyRequest(null);
    setActiveTab("post");
  };
  const tabs = [
    { id: "post",     icon: "📝", label: "Post Request"      },
    { id: "find",     icon: "🔍", label: "Find Match"        },
    { id: "matching", icon: "🎯", label: "Matching Requests", badge: !!myRequest },
  ];
  return (
    <div className="app-wrapper">
      <div className="app-container">
        {/* Header */}
        <header className="app-header">
          <span className="app-logo">📋</span>
          <h1 className="app-title">FFCS Swap & Review</h1>
          <p className="app-subtitle">Smart slot matching · No more WhatsApp spam</p>
        </header>
        <nav className="tab-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              {tab.label}
              {tab.badge && (
                <span className="tab-live-dot" title="You have a live request" />
              )}
            </button>
          ))}
        </nav>
        <main>
          <div style={{ display: activeTab === "post"     ? "block" : "none" }}>
            <div className="single-col-layout">
              <ExchangeForm onSubmitted={handleSubmitted} />
            </div>
          </div>
          <br></br>
          <div style={{ display: activeTab === "find"     ? "block" : "none" }}>
            <div className="single-col-layout">
              <FindMatch />
            </div>
          </div>
          <div style={{ display: activeTab === "matching" ? "block" : "none" }}>
            <div className="single-col-layout">
              <MatchingTab myRequest={myRequest} onWithdraw={handleWithdraw} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
export default App;
