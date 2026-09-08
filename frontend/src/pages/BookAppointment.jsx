import { useEffect, useState } from "react";
import client from "../api/client";

const TIME_SLOTS = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
];

export default function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentDate, setAppointmentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    client.get("/doctors").then((res) => setDoctors(res.data));
  }, []);

  async function handleBook(e) {
    e.preventDefault();
    setMessage("");
    try {
      const { data } = await client.post("/appointments", {
        doctor_id: selectedDoctor.id,
        appointment_date: appointmentDate,
        time_slot: timeSlot,
        reason,
      });
      setMessage(`Appointment booked! Your token number is #${data.token_number}.`);
      setReason("");
    } catch (err) {
      setMessage("Could not book appointment. Please try again.");
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4">
      <h1 className="text-2xl font-bold text-primary-700 mb-6">Book an Appointment</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h2 className="font-semibold mb-3">Choose a doctor</h2>
          <div className="space-y-2">
            {doctors.map((doc) => (
              <button
                key={doc.id}
                onClick={() => setSelectedDoctor(doc)}
                className={`w-full text-left border rounded px-4 py-3 ${
                  selectedDoctor?.id === doc.id ? "border-primary-600 bg-primary-50" : "border-gray-200 bg-white"
                }`}
              >
                <div className="font-medium">{doc.name}</div>
                <div className="text-sm text-gray-500">{doc.department}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-semibold mb-3">Appointment details</h2>
          {!selectedDoctor ? (
            <p className="text-sm text-gray-500">Select a doctor to continue.</p>
          ) : (
            <form onSubmit={handleBook} className="space-y-3 bg-white p-4 rounded-lg shadow">
              <div>
                <label className="text-sm text-gray-600">Date</label>
                <input
                  type="date"
                  className="w-full border rounded px-3 py-2"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Time slot</label>
                <select className="w-full border rounded px-3 py-2" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Reason for visit (optional)</label>
                <textarea className="w-full border rounded px-3 py-2" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} />
              </div>
              <button className="w-full bg-primary-600 text-white py-2 rounded hover:bg-primary-700">Book Appointment</button>
              {message && <p className="text-sm text-primary-700">{message}</p>}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
