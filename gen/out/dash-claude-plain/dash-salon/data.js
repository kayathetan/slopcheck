// Sample data for one day at the salon. Times are minutes after midnight.
window.SALON = {
  open: 9 * 60,
  close: 19 * 60,
  stylists: [
    { id: "maren", name: "Maren Holt", role: "Senior stylist" },
    { id: "theo", name: "Theo Barnes", role: "Stylist" },
    { id: "priya", name: "Priya Shah", role: "Colourist" },
    { id: "jonah", name: "Jonah Reid", role: "Junior stylist" },
    { id: "ines", name: "Ines Moreau", role: "Senior stylist" }
  ],
  // type: cut | colour | style | treat
  appointments: [
    { s: "maren", t: "9:00", d: 90, client: "Hannah Okafor", service: "Balayage", type: "colour", price: 185 },
    { s: "maren", t: "10:45", d: 60, client: "Ruth Delaney", service: "Cut & finish", type: "cut", price: 58 },
    { s: "maren", t: "12:00", d: 45, client: "Sofia Marchetti", service: "Blow-dry", type: "style", price: 35 },
    { s: "maren", t: "13:30", d: 120, client: "Clara Lindqvist", service: "Full colour & cut", type: "colour", price: 165, note: "Patch test done 28 Nov" },
    { s: "maren", t: "15:45", d: 60, client: "Abi Thompson", service: "Cut & finish", type: "cut", price: 58 },
    { s: "maren", t: "17:00", d: 90, client: "Nadia Rahman", service: "Balayage", type: "colour", price: 185, first: true },

    { s: "theo", t: "9:30", d: 30, client: "Marcus Bell", service: "Gents cut", type: "cut", price: 32 },
    { s: "theo", t: "10:15", d: 60, client: "Leah Fitzgerald", service: "Cut & finish", type: "cut", price: 58 },
    { s: "theo", t: "11:30", d: 30, client: "Joanna Price", service: "Fringe & blow-dry", type: "style", price: 42 },
    { s: "theo", t: "12:30", d: 45, client: "Daniel Osei", service: "Gents cut & beard", type: "cut", price: 40, noShow: true },
    { s: "theo", t: "14:00", d: 60, client: "Mei Tanaka", service: "Cut & finish", type: "cut", price: 58 },
    { s: "theo", t: "15:30", d: 45, client: "Grace Holloway", service: "Blow-dry", type: "style", price: 35 },
    { s: "theo", t: "16:30", d: 30, client: "Owen Hartley", service: "Gents cut", type: "cut", price: 32 },
    { s: "theo", t: "17:30", d: 60, client: "Yasmin Ali", service: "Cut & finish", type: "cut", price: 58, first: true },

    { s: "priya", t: "9:00", d: 150, client: "Elena Novak", service: "Full head highlights", type: "colour", price: 160 },
    { s: "priya", t: "12:00", d: 45, client: "Beth Carey", service: "Toner & gloss", type: "colour", price: 45 },
    { s: "priya", t: "13:00", d: 60, client: "Diane Moss", service: "Root colour", type: "colour", price: 75 },
    { s: "priya", t: "14:30", d: 180, client: "Freya Collins", service: "Colour correction", type: "colour", price: 240, note: "Box dye over old highlights. Deposit paid." },
    { s: "priya", t: "18:00", d: 30, client: "Laura Brennan", service: "Toner", type: "colour", price: 45 },

    { s: "jonah", t: "10:00", d: 45, client: "Tessa Grant", service: "Blow-dry", type: "style", price: 35 },
    { s: "jonah", t: "11:00", d: 30, client: "Amira Haddad", service: "Fringe trim", type: "cut", price: 12 },
    { s: "jonah", t: "13:00", d: 45, client: "Kate Wilmot", service: "Blow-dry", type: "style", price: 35 },
    { s: "jonah", t: "15:00", d: 60, client: "Ivy Chen", service: "Cut & finish", type: "cut", price: 48 },
    { s: "jonah", t: "16:30", d: 45, client: "Rosie Doyle", service: "Blow-dry", type: "style", price: 35, first: true },

    { s: "ines", t: "9:30", d: 150, client: "Lucia Ferreira", service: "Keratin smoothing", type: "treat", price: 210 },
    { s: "ines", t: "12:30", d: 60, client: "Holly Sutton", service: "Cut & finish", type: "cut", price: 58 },
    { s: "ines", t: "13:45", d: 60, client: "Zoe Barker", service: "Cut & finish", type: "cut", price: 58, cancelled: true },
    { s: "ines", t: "15:00", d: 120, client: "Sam Whitfield", service: "Balayage", type: "colour", price: 185 },
    { s: "ines", t: "17:30", d: 45, client: "Chloe Mason", service: "Blow-dry", type: "style", price: 35 }
  ],
  // Service takings for the 13 days before today, oldest first.
  // The salon is closed on Mondays, so those days show as closed whatever the figure.
  history: [2140, 1985, 1840, 1720, 1890, 2310, 2655, 2480, 2025, 1910, 1655, 2060, 2395],
  weeklyTarget: 12500
};
