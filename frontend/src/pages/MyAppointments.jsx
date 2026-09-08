import { useEffect, useState } from "react";
import client from "../api/client";

const STATUS_STYLES = {
  waiting: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-500",
};

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);

  function load() {
    client.get("/appointments/me").then((res) => setAppointments(res.data));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCancel(id) {
    await client.delete(`/appointments/${id}`);
    load();
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4">
      <h1 className="text-2xl font-bold text-primary-700 mb-6">My Appointments</h1>
      <div className="space-y-3">
        {appointments.length === 0 && <p className="text-gray-500">No appointments yet.</p>}
        {appointments.map((appt) => (
          <div key={appt.id} className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">
                {appt.doctor_name} <span className="text-sm text-gray-500">({appt.department})</span>
              </div>
              <div className="text-sm text-gray-500">
                {appt.appointment_date} · {appt.time_slot} · Token #{appt.token_number}
              </div>
              {appt.queue_position != null && appt.status !== "completed" && appt.status !== "cancelled" && (
                <div className="text-sm text-primary-700 mt-1">
                  {appt.queue_position === 1 ? "You're next!" : `${appt.queue_position - 1} patient(s) ahead of you`}
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-2 py-1 rounded-full ${STATUS_STYLES[appt.status]}`}>
                {appt.status.replace("_", " ")}
              </span>
              {appt.status === "waiting" && (
                <button onClick={() => handleCancel(appt.id)} className="text-sm text-red-600 hover:underline">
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
