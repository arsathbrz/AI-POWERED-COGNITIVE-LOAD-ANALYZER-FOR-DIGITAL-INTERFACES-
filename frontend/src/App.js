import React, { useState } from "react";
import GaugeChart from "react-gauge-chart";
import "./styles.css";
import jsPDF from "jspdf";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000";

function App() {
  const [image, setImage] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [result, setResult] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usageCount, setUsageCount] = useState(0);
  const [loadingText, setLoadingText] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const region =
  result && selectedRegion !== null && result.regions
    ? result.regions[selectedRegion]
    : null;
  const handleUpgrade = () => {
  alert("Demo payment successful");
  setIsPremium(true);
};
  const getWorstRegionIndex = (regions) => {
    if (!regions || regions.length === 0) return null;

    let maxIndex = 0;
    let maxIntensity = regions[0].intensity || 0;

    regions.forEach((r, i) => {
      if ((r.intensity || 0) > maxIntensity) {
        maxIntensity = r.intensity;
        maxIndex = i;
      }
    });

    return maxIndex;
  };

  const handleUpload = (event) => {
    const file = event.target.files[0];

    if (file) {
      setImage(URL.createObjectURL(file));
      setResult(null);
      setSelectedRegion(null);
    }
  };

  const analyzeUI = async () => {
    const fileInput = document.querySelector('input[type="file"]');
    const file = fileInput.files[0];

    if (!isPremium && usageCount >= 5) {
      alert("Limit reached. Upgrade to continue.");
      return;
    }

    if (!file) {
      alert("Please upload an image first");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setLoading(true);

    setLoadingText("Analyzing brightness...");
    await new Promise(r => setTimeout(r, 500));

    setLoadingText("Detecting complexity...");
    await new Promise(r => setTimeout(r, 500));

    setLoadingText("Mapping regions...");
    await new Promise(r => setTimeout(r, 500));

        try {
          const response = await fetch(`${API_URL}/analyze`, {
            method: "POST",
            body: formData,
          });

          const data = await response.json();
          setResult(data);
          setUsageCount(prev => prev + 1);
          if (data.regions && data.regions.length > 0) {
            const worst = getWorstRegionIndex(data.regions);
            setSelectedRegion(worst);
          } else {
            setSelectedRegion(null);
          }
        } catch (error) {
          console.error("Backend error:", error);
          alert("Backend not reachable. Please try again in a few seconds (server may be waking up).");
        }

        setLoading(false);
        setLoadingText("");
      };

      const generateSummary = (data) => {
      if (!data) return "";

      let summary = "Your UI ";

      if (data.brightness > 200) {
        summary += "has high brightness issues ";
      } else if (data.brightness < 80) {
        summary += "has low brightness ";
      } else {
        summary += "has balanced brightness ";
      }

      if (data.complexity > 50) {
        summary += "and high visual complexity ";
      } else if (data.complexity > 20) {
        summary += "and moderate complexity ";
      } else {
        summary += "and low visual complexity ";
      }

      summary += "which may reduce readability and user experience.";

      return summary;
    };

    const downloadReport = () => {
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.text("UI Analysis Report", 20, 20);

      doc.setFontSize(12);
      doc.text(`Brightness: ${result.brightness}`, 20, 40);
      doc.text(`Cognitive Load: ${result.cognitiveLoad}`, 20, 50);
      doc.text(`Complexity: ${result.complexity}`, 20, 60);
      doc.text(`Quality Score: ${result.qualityScore}`, 20, 70);

      doc.text("Issues:", 20, 90);
      result.issues.forEach((issue, index) => {
        doc.text(`- ${issue}`, 25, 100 + index * 10);
      });

      doc.text("Suggestion:", 20, 130);
      doc.text(result.suggestion, 20, 140, { maxWidth: 170 });

      doc.save("ui-report.pdf");
    };

  const handlePremium = () => {
    alert("Demo Payment Successful! Premium Unlocked 🚀");
    setUsageCount(0); // reset for demo
  };

  const handleRegister = () => {
    if (!username || !password || !confirmPassword) {
      alert("Fill all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    localStorage.setItem("user", JSON.stringify({ username, password }));
    alert("Registered successfully! Please login.");
    setIsRegistering(false);
  };

  const handleLogin = () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser) {
      alert("No user found. Please register.");
      return;
    }

    if (
      storedUser.username === username &&
      storedUser.password === password
    ) {
      setIsLoggedIn(true);
    } else {
      alert("Invalid credentials");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="auth-container">
        <h2>{isRegistering ? "Register" : "Login"}</h2>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {isRegistering && (
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        )}

        <button onClick={isRegistering ? handleRegister : handleLogin}>
          {isRegistering ? "Register" : "Login"}
        </button>

        <p onClick={() => setIsRegistering(!isRegistering)} style={{ cursor: "pointer", marginTop: "10px" }}>
          {isRegistering
            ? "Already have an account? Login"
            : "Create an account"}
        </p>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <nav className="navbar">
          <h1 className="logo">CogniUX</h1>
          <button className="nav-btn" onClick={handleLogout}>
            Logout
          </button>
        </nav>

        <section className="hero">
          <h2>Analyze UI. Reduce Cognitive Load.</h2>
          <p>
            Upload your UI screenshot and get real insights about
            brightness, complexity, cognitive load, and overall quality.
          </p>
        </section>

        <section className="upload-section">
          <h3>Upload Your UI</h3>

          <div className="upload-box">
            <input type="file" accept="image/*" onChange={handleUpload} />
          </div>

          {image && (
            <div className="preview-section">
              <div className="preview-card">
                <h4>Preview</h4>
                <div className="image-wrapper">
                  <img src={image} alt="preview" className="preview-image" />

                  {result?.regions?.map((r, i) => (
                    <div
                      key={i}
                      className={`overlay ${r.type} ${selectedRegion === i ? "active" : ""}`}
                      onClick={() => setSelectedRegion(i)}
                      style={{
                        top: `${(r.y / result.imageHeight) * 100}%`,
                        left: `${(r.x / result.imageWidth) * 100}%`,
                        width: `${(r.width / result.imageWidth) * 100}%`,
                        height: `${(r.height / result.imageHeight) * 100}%`,
                      }}
                    >
                    <span>
                      {selectedRegion === i && "⚠ Primary Issue — "}
                      {r.type === "bright" && "Too Bright — may reduce readability"}
                      {r.type === "dark" && "Too Dark — low visibility"}
                      {r.type === "complex" && "Too Complex — high cognitive load"}
                    </span>
                    </div>
                  ))}
                </div>
                
                {region && (
                <div className="explanation-card">
                  <h4>⚠️ Primary Issue Detected</h4>
                    <p>
                      {region.type === "bright" &&
                        (region.intensity > 0.7
                          ? "This area is extremely bright. It can strongly affect readability."
                          : "This area is slightly bright. It may affect visual comfort.")}

                      {region.type === "dark" &&
                        (region.intensity > 0.7
                          ? "This area is very dark. Important content may be missed."
                          : "This area is slightly dark. Visibility could be improved.")}

                      {region.type === "complex" &&
                        (region.intensity > 0.7
                          ? "This area is highly complex. It significantly increases cognitive load."
                          : "This area has moderate complexity. Consider simplifying it.")}
                    </p>

                    <p className="suggestion">
                      {region.type === "bright" &&
                        (region.intensity > 0.7
                          ? "Reduce brightness significantly or add contrast."
                          : "Slightly reduce brightness for better balance.")}

                      {region.type === "dark" &&
                        (region.intensity > 0.7
                          ? "Increase brightness or highlight key elements clearly."
                          : "Improve visibility with better contrast.")}

                      {region.type === "complex" &&
                        (region.intensity > 0.7
                          ? "Reduce elements and simplify layout drastically."
                          : "Clean up minor clutter for better clarity.")}
                    </p>
                </div>
              )}
                {!isPremium && usageCount >= 5 ? (
                  <div className="upgrade-box">
                    <p>🚫 Free limit reached (5 uses)</p>
                    <button className="upgrade-btn" onClick={() => setShowPayment(true)}>
                      Unlock Premium
                    </button>
                  </div>
                ) : (
                  <button className="analyze-btn" onClick={analyzeUI}>
                    {loading ? loadingText : "Analyze UI"}
                  </button>
                )}
              </div>
            </div>
          )}

          {result && (
            <div className="result-box">
              <div className="summary-box">
                {generateSummary(result)}
              </div>
              <div className="score-row">
                <div className="score-card">
                  <h4>Cognitive Load</h4>

                  <div className="gauge-wrapper">
                    <GaugeChart
                      id="cognitive-load-gauge"
                      nrOfLevels={3}
                      percent={result.cognitiveLoad / 100}
                      colors={["#22c55e", "#facc15", "#ef4444"]}
                      arcWidth={0.3}
                      textColor="#000"
                    />
                  </div>

                  <p className="score-text">
                    {result.cognitiveLoad}/100 —
                    {result.cognitiveLoad <= 25
                      ? " Low"
                      : result.cognitiveLoad <= 60
                      ? " Medium"
                      : " High"}
                  </p>
                </div>

                <div className="score-card">
                  <h4>Quality Score</h4>

                  <div className="score-bar">
                    <div
                      className="score-fill quality-fill"
                      style={{ width: `${result.qualityScore}%` }}
                    ></div>
                  </div>

                  <p className="score-text">
                    {result.qualityScore >= 80
                    ? " Excellent"
                    : result.qualityScore >= 60
                    ? " Good"
                    : " Poor"}
                  </p>
                </div>
              </div>

              <div className="metrics-row">
                <div className="metric-card">
                <h5>Brightness</h5>
                <div className="metric-value">{result.brightness}</div>

                <span className={`metric-label ${
                  result.brightness > 200
                    ? "bad"
                    : result.brightness < 80
                    ? "warn"
                    : "good"
                }`}>
                  {result.brightness > 200
                    ? "Too Bright"
                    : result.brightness < 80
                    ? "Too Dark"
                    : "Balanced"}
                </span>
              </div>

                <div className="metric-card">
                  <h5>Complexity</h5>
                  <div className="metric-value">{result.complexity}</div>

                  <span className={`metric-label ${
                    result.complexity > 50
                      ? "bad"
                      : result.complexity > 20
                      ? "warn"
                      : "good"
                  }`}>
                    {result.complexity > 50
                      ? "High"
                      : result.complexity > 20
                      ? "Moderate"
                      : "Low"}
                  </span>
                </div>
              </div>

              <div className="feedback-grid">
                <div className="feedback-card issue-card">
                  <h4>⚠ Issues Detected</h4>

                  <ul>
                    {result.issues.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="feedback-card suggestion-card">
                  <h4>💡 Suggestions</h4>
                  <p>{result.suggestion}</p>
                </div>
              </div>
              <div style={{ marginTop: "20px" }}>
                
                {usageCount <= 5 ? (
                  <button className="download-btn" onClick={downloadReport}>
                    Download Report
                  </button>
                ) : (
                  <button className="premium-btn" onClick={handlePremium}>
                    Go Premium to Download More Reports
                  </button>
                )}

              </div>
            </div>
          )}
        </section>
        <section className="how-it-works">
          <h2>How It Works</h2>

          <div className="steps">
            <div className="step">
              <h3>1. Upload UI</h3>
              <p>Select your UI screenshot or design file.</p>
            </div>

            <div className="step">
              <h3>2. Analyze</h3>
              <p>Our system evaluates brightness, complexity, and cognitive load.</p>
            </div>

            <div className="step">
              <h3>3. Get Insights</h3>
              <p>Receive actionable suggestions to improve usability.</p>
            </div>
          </div>
        </section>
        {showPayment && (
        <div className="payment-overlay">
          <div className="payment-modal">
            <h3>Upgrade to Premium</h3>

            <p className="price">₹99 / month</p>

            <ul>
              <li>✔ Unlimited analysis</li>
              <li>✔ Download reports</li>
              <li>✔ Full access to insights</li>
            </ul>

            <button
              className="pay-btn"
              onClick={() => {
                setIsPremium(true);
                setShowPayment(false);
                alert("Payment Successful 🎉");
              }}
            >
              Pay Now
            </button>

            <button
              className="close-btn"
              onClick={() => setShowPayment(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default App;