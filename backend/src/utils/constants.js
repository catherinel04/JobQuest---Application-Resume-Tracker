// Canonical pipeline order + a color per status. Used by both the
// applications route (to stamp `color` on write) and the dashboard
// stats route (to build the funnel).
const STATUS_ORDER = ["Applied", "Screening", "Interview", "Offer", "Rejected"];

const STATUS_COLORS = {
  Applied: "#5B8DEF", // blue
  Screening: "#7C5CFC", // purple
  Interview: "#D6478A", // pink/magenta
  Offer: "#22B07D", // green
  Rejected: "#94A3B8", // slate/gray
};

function colorForStatus(status) {
  return STATUS_COLORS[status] || STATUS_COLORS.Applied;
}

module.exports = { STATUS_ORDER, STATUS_COLORS, colorForStatus };
