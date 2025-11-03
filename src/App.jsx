import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Chart from "chart.js/auto";
import annotationPlugin from "chartjs-plugin-annotation";

Chart.register(annotationPlugin);

const SOCKET_URL = "http://localhost:8000";

const ACCENTS = {
  orange: "#ff6f00",
  yellow: "#ffc107",
  red: "#dc3545",
  green: "#21c97a",
  cyan: "#28e0eb",
};

function LiveAlerts({ alerts }) {
  return (
    <section className="bg-[#181818] rounded-2xl shadow-lg p-6 mb-8 border-l-4 border-orange-500/70 relative overflow-hidden">
      <h2 className="text-2xl font-bold mb-4 flex items-center text-white">
        <span className="mr-2">🚨</span> Live Alerts
      </h2>
      <div className="max-h-44 overflow-y-auto space-y-3 pr-2">
        {alerts.length === 0 && (
          <div className="text-gray-400 italic">No alerts yet.</div>
        )}
        {alerts.map((alert, i) => (
          <div
            key={i}
            className={`flex items-center animate-fadeIn`}
            style={{ animationDelay: `${0.05 * i}s` }}
          >
            <span
              className={`h-3 w-3 rounded-full mr-3 shadow-md ${
                alert.level === "high"
                  ? "bg-red-600"
                  : alert.level === "medium"
                  ? "bg-yellow-400"
                  : "bg-gray-400"
              }`}
            />
            <span className="text-white font-mono text-sm">{alert.text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactsSection({ contacts, addContact }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    addContact({ name, phone });
    setName("");
    setPhone("");
  }

  return (
    <section className="bg-[#181818] rounded-2xl shadow-lg p-6 mb-8 border-l-4 border-yellow-500/70">
      <h2 className="text-2xl font-bold mb-4 flex items-center text-white">
        <span className="mr-2">📱</span> Alert Contacts (SMS)
      </h2>
      <ul className="mb-4 space-y-1">
        {contacts.map((c, i) => (
          <li key={i} className="flex items-center gap-2 text-gray-200">
            <span className="inline-block bg-yellow-500/60 w-2 h-2 rounded-full" />
            <span>{c.name}</span>
            <span className="font-mono text-yellow-400">{c.phone}</span>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="flex gap-4 flex-wrap items-center">
        <input
          type="text"
          placeholder="Name"
          className="bg-[#101010] border-2 border-orange-500/50 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-400 transition"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Phone Number"
          className="bg-[#101010] border-2 border-orange-500/50 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-400 transition"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
        <button
          type="submit"
          className="bg-orange-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-orange-600 shadow-md transition"
        >
          Add Contact
        </button>
      </form>
    </section>
  );
}

function CameraFeed() {
  return (
    <section className="bg-[#181818] rounded-2xl shadow-lg p-6 mb-8 border-2 border-orange-500/80">
      <h2 className="text-2xl font-bold mb-4 flex items-center text-white">
        <span className="mr-2">🎥</span> Live Feed (CAM-01)
      </h2>
      <div className="w-full flex justify-center">
        <div className="rounded-lg overflow-hidden border-4 border-orange-400/80 shadow-orange animate-glow">
          <img
            src="/video_feed"
            alt="Live Camera Feed"
            className="w-full max-h-72 object-cover bg-black"
            style={{ minWidth: 320, minHeight: 180 }}
          />
        </div>
      </div>
    </section>
  );
}

function LivePeopleCount({ count }) {
  let bg;
  if (count > 10) bg = "bg-red-700/70 shadow-red-500/30";
  else if (count > 5) bg = "bg-yellow-700/70 shadow-yellow-500/30";
  else bg = "bg-green-800/70 shadow-green-500/30";

  return (
    <section
      className={`rounded-2xl shadow-lg p-8 mb-8 flex flex-col items-center border-t-4 border-b-4 border-yellow-400/60 ${bg} transition-colors duration-300`}
    >
      <h2 className="text-2xl font-bold mb-2 text-white flex items-center">
        <span className="mr-2">👥</span> Live People Count
      </h2>
      <div className="text-white font-extrabold text-[7rem] leading-none drop-shadow-xl select-none animate-pop">
        {count}
      </div>
    </section>
  );
}

function CrowdTrendGraph({ data }) {
  const chartRef = useRef();
  const chartInstance = useRef();

  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const labels = Array.from({ length: data.length }, (_, i) => i + 1);
    const liveCounts = data.map(d => d.live);
    const predictedCounts = data.map(d => d.predicted);

    chartInstance.current = new Chart(chartRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Live Count",
            data: liveCounts,
            borderColor: ACCENTS.green,
            backgroundColor: "rgba(33,201,122,0.1)",
            borderWidth: 3,
            tension: 0.3,
            fill: false,
          },
          {
            label: "Predicted Count",
            data: predictedCounts,
            borderColor: ACCENTS.cyan,
            borderDash: [6, 6],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.4,
            fill: false,
          }
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: "#fff",
              font: { size: 14 }
            }
          },
          annotation: {
            annotations: {
              threshold: {
                type: "line",
                yMin: 10,
                yMax: 10,
                borderColor: ACCENTS.red,
                borderWidth: 2,
                borderDash: [8, 8],
                label: {
                  enabled: true,
                  content: "Threshold (10)",
                  color: "#fff",
                  backgroundColor: ACCENTS.red,
                  position: "start",
                  font: { weight: 600 },
                  yAdjust: -16,
                }
              }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: "#fff" },
            grid: { color: "#303030" }
          },
          y: {
            beginAtZero: true,
            ticks: { color: "#fff" },
            grid: { color: "#202020" }
          }
        }
      }
    });
    // eslint-disable-next-line
  }, [data]);

  return (
    <section className="bg-[#181818] rounded-2xl shadow-lg p-6 mb-8 border-l-4 border-cyan-400/70">
      <h2 className="text-2xl font-bold mb-4 flex items-center text-white">
        <span className="mr-2">📈</span> Crowd Trend (Last 30 Updates)
      </h2>
      <div className="w-full h-64">
        <canvas ref={chartRef} height={220} />
      </div>
    </section>
  );
}

function CrowdPrediction({ prediction, slider, setSlider, predictionOptions }) {
  return (
    <section className="bg-[#181818] rounded-2xl shadow-lg p-6 mb-8 border-l-4 border-orange-400/70">
      <h2 className="text-2xl font-bold mb-4 text-white flex items-center">
        <span className="mr-2">🔮</span> Crowd Prediction
      </h2>
      <div className="mb-4 text-lg text-gray-300">
        Prediction for next{" "}
        <span className="font-bold text-orange-400" id="slider-value">
          {slider}
        </span>{" "}
        minutes:
      </div>
      <div className="text-6xl font-extrabold text-yellow-400 mb-4 drop-shadow-xl select-none">
        ~{prediction}
      </div>
      <input
        type="range"
        min={5}
        max={60}
        step={5}
        value={slider}
        onChange={e => setSlider(Number(e.target.value))}
        className="w-full accent-orange-500"
        list="ticks"
      />
      <datalist id="ticks">
        {predictionOptions.map((min, i) => (
          <option key={i} value={min} label={min.toString()} />
        ))}
      </datalist>
      <div className="flex justify-between text-xs text-gray-400 mt-2">
        <span>5m</span>
        <span>60m</span>
      </div>
    </section>
  );
}

export default function App() {
  // App state
  const [alerts, setAlerts] = useState([]);
  const [contacts, setContacts] = useState([
    { name: "Security Lead", phone: "+91 98XXXXXX01" },
    { name: "Supervisor", phone: "+91 98XXXXXX02" },
  ]);
  const [liveCount, setLiveCount] = useState(0);
  const [trendData, setTrendData] = useState([]);
  const [prediction, setPrediction] = useState(0);
  const [slider, setSlider] = useState(5);
  const [predictionMap, setPredictionMap] = useState({});

  // Socket.IO connection & listeners
  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on("broadcast_data", data => {
      const { count = 0, prediction = {} } = data;

      setLiveCount(count);
      setPredictionMap(prediction);

      // For graph: keep last 30
      setTrendData(prev => {
        const next = [
          ...prev,
          {
            live: count,
            predicted: prediction[`${slider}min`] || 0,
          },
        ].slice(-30);
        return next;
      });

      // Alerts
      if (count > 10) {
        const now = new Date();
        const time = now
          .toLocaleTimeString("en-GB", { hour12: false })
          .split(".")[0];
        setAlerts(prev => [
          {
            text: `[${time}] ALERT: High crowd at Main Gate! (Count: ${count})`,
            level: "high",
          },
          ...prev.slice(0, 49), // keep last 50
        ]);
      }
    });

    return () => socket.disconnect();
    // eslint-disable-next-line
  }, [slider]);

  // Update prediction on slider change
  useEffect(() => {
    setPrediction(predictionMap[`${slider}min`] || 0);
  }, [slider, predictionMap]);

  function handleAddContact(contact) {
    setContacts(prev => [contact, ...prev]);
  }

  return (
    <div className="min-h-screen w-full bg-black text-white font-sans px-2 md:px-0">
      <div className="max-w-2xl mx-auto py-12">
        <h1 className="text-4xl font-extrabold mb-10 text-orange-500 text-center drop-shadow-xl">
          Security Dashboard <span className="text-yellow-400">(SOC)</span>
        </h1>
        <LiveAlerts alerts={alerts} />
        <ContactsSection contacts={contacts} addContact={handleAddContact} />
        <CameraFeed />
        <LivePeopleCount count={liveCount} />
        <CrowdTrendGraph data={trendData} />
        <CrowdPrediction
          prediction={prediction}
          slider={slider}
          setSlider={setSlider}
          predictionOptions={[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]}
        />
        <footer className="text-gray-600 text-xs text-center mt-12 pb-4">
          &copy; {new Date().getFullYear()} Security Operations Center Dashboard &mdash; Modern, Responsive, Dark Mode
        </footer>
      </div>
    </div>
  );
}

// Animations (Tailwind CSS custom classes to be added to tailwind.config.js)
// e.g. for fadeIn, pop, and glow