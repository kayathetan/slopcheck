// Sample data for the front-desk dashboard. Generated with a seeded RNG so the
// day looks the same on every load.
(function () {
  let seed = 20261207;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  const providers = [
    { id: "pr1", name: "Dr. Ana Reyes", short: "Reyes", role: "Family medicine", color: "#2f6f62" },
    { id: "pr2", name: "Dr. Samuel Lindqvist", short: "Lindqvist", role: "Family medicine", color: "#3d5a99" },
    { id: "pr3", name: "Dr. Priya Natarajan", short: "Natarajan", role: "Pediatrics", color: "#8a4f7d" },
    { id: "pr4", name: "Jo Whitfield, NP", short: "Whitfield", role: "Nurse practitioner", color: "#9a6a1f" },
  ];

  const first = ["Maya", "Eli", "Rosa", "Theo", "Hana", "Marcus", "Ines", "Owen", "Leila", "Gus", "Nora",
    "Felix", "Ada", "Jonah", "Wren", "Tomás", "Grace", "Idris", "June", "Kofi", "Lena", "Ravi", "Sofia",
    "Arlo", "Beatrix", "Cal", "Dana", "Emeka", "Frida", "Hugo", "Ivy", "Jasper", "Kira", "Luca", "Mina"];
  const last = ["Alvarez", "Brennan", "Chu", "Dabrowski", "Eriksen", "Fofana", "Garrido", "Holt", "Ibarra",
    "Janssen", "Kowalski", "Laine", "Mbeki", "Novak", "Osei", "Pereira", "Quinn", "Rasmussen", "Sato",
    "Tran", "Underwood", "Varga", "Whitaker", "Yilmaz", "Zielinski", "Moreau", "Haddad", "Kimura"];

  const adultReasons = ["Annual physical", "Blood pressure follow-up", "Diabetes check", "Medication review",
    "Back pain", "Cough, 2 weeks", "Lab results review", "Rash", "Ear pain", "Flu shot", "Knee pain",
    "Anxiety follow-up", "Pre-op clearance", "Sinus congestion", "Headaches", "Thyroid follow-up"];
  const pedsReasons = ["Well child, 12 mo", "Well child, 4 yr", "Fever", "Ear infection follow-up",
    "Immunizations", "Sports physical", "Asthma check", "Rash", "Sore throat", "Well child, 6 mo"];
  const insurers = ["Blue Cross PPO", "Aetna HMO", "Medicare", "Medicaid", "UnitedHealthcare", "Self-pay", "Cigna"];

  const appointments = [];
  let n = 0;
  for (const p of providers) {
    let t = 8 * 60;
    const end = 17 * 60;
    while (t < end) {
      if (t >= 12 * 60 && t < 13 * 60) { t = 13 * 60; continue; } // lunch
      const length = p.id === "pr4" ? pick([15, 15, 20, 30]) : pick([15, 20, 20, 30, 30, 40]);
      if (t + length > end) break;
      if (rand() < 0.12) { t += 15; continue; } // open slot
      const peds = p.id === "pr3";
      const age = peds ? 1 + Math.floor(rand() * 16) : 19 + Math.floor(rand() * 68);
      n++;
      appointments.push({
        id: "a" + n,
        mrn: String(400000 + Math.floor(rand() * 99999)),
        name: pick(first) + " " + pick(last),
        age,
        reason: peds ? pick(pedsReasons) : pick(adultReasons),
        insurance: pick(insurers),
        provider: p.id,
        start: t,
        length,
        newPatient: rand() < 0.15,
        balance: rand() < 0.25 ? Math.round(rand() * 180 + 20) : 0,
        // these get filled in by the app based on the current time
        status: "booked",
        arrivedAt: null,
        roomedAt: null,
        doneAt: null,
        room: null,
        _r: rand(),
      });
      t += length;
    }
  }

  const rooms = ["Exam 1", "Exam 2", "Exam 3", "Exam 4", "Exam 5", "Peds 6"];

  const inbox = [
    { id: "i1", kind: "Lab", text: "Lipid panel back for Rosa Haddad", meta: "Quest · flagged high LDL", urgent: true },
    { id: "i2", kind: "Refill", text: "Lisinopril 10 mg refill request, Marcus Holt", meta: "Pharmacy fax · 2 refills left" },
    { id: "i3", kind: "Call", text: "Parent of Arlo Tran asking about fever dosing", meta: "Voicemail · 3 min" , urgent: true },
    { id: "i4", kind: "Records", text: "Records request from Riverside Ortho", meta: "For Grace Novak · signed release on file" },
    { id: "i5", kind: "Prior auth", text: "MRI lumbar spine needs prior auth", meta: "Aetna HMO · Eli Brennan" },
    { id: "i6", kind: "Refill", text: "Albuterol inhaler refill, Kira Sato", meta: "Patient portal" },
    { id: "i7", kind: "Lab", text: "Strep culture negative, Wren Osei", meta: "In-house · notify parent" },
  ];

  window.CLINIC_DATA = { providers, appointments, rooms, inbox };
})();
