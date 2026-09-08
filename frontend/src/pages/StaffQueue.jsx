import { useEffect, useState } from "react";
import client from "../api/client";

const STATUS_STYLES = {
  waiting: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-500",
};

export default function StaffQueue() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(null);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    client.get("/doctors").then((res) => {
      setDoctors(res.data);
      if (res.data.length) setSelectedDoctorId(res.data[0].id);
    });
  }, []);

  function loadQueue() {
    if (!selectedDoctorId) return;
    client.get(`/queue/${selectedDoctorId}`, { params: { date } }).then((res) => setQueue(res.data));
  }

  useEffect(() => {
    loadQueue();
  }, [selectedDoctorId, date]);

  async function updateStatus(id, status) {
    await client.patch(`/queue/${id}/status`, { status });
    loadQueue();
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4">
      <h1 className="text-2xl font-bold text-primary-700 mb-6">Staff Queue View</h1>
      <div className="flex gap-4 mb-6">
        <select
          className="border rounded px-3 py-2"
          value={selectedDoctorId || ""}
          onChange={(e) => setSelectedDoctorId(Number(e.target.value))}
        >
          {doctors.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.name} — {doc.department}
            </option>
          ))}
        </select>
        <input type="date" className="border rounded px-3 py-2" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="space-y-2">
        {queue.length === 0 && <p className="text-gray-500">No appointments for this date.</p>}
        {queue.map((appt) => (
          <div key={appt.id} className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">
                Token #{appt.token_number} — {appt.patient_name}
              </div>
              <div className="text-sm text-gray-500">
                {appt.time_slot} {appt.reason ? `· ${appt.reason}` : ""}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-1 rounded-full ${STATUS_STYLES[appt.status]}`}>
                {appt.status.replace("_", " ")}
              </span>
              {appt.status === "waiting" && (
                <button
                  onClick={() => updateStatus(appt.id, "in_progress")}
                  className="text-sm bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
                >
                  Start
                </button>
              )}
              {appt.status === "in_progress" && (
                <button
                  onClick={() => updateStatus(appt.id, "completed")}
                  className="text-sm bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                >
                  Complete
                </button>
              )}
              {(appt.status === "waiting" || appt.status === "in_progress") && (
                <button onClick={() => updateStatus(appt.id, "cancelled")} className="text-sm text-red-600 hover:underline">
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
