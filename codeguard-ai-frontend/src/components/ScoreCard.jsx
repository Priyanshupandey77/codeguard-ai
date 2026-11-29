import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

const getScoreColor = (score) => {
  if (score <= 3) return "#ef4444"; // red-500
  if (score <= 6) return "#eab308"; // yellow-500
  if (score <= 8) return "#3b82f6"; // blue-500

  return "#22c55e"; // green-500
};

const ScoreCard = ({ score }) => {
  const numericScore = Number.isFinite(Number(score))
    ? Math.max(0, Math.min(10, Number(score)))
    : 0;
  const color = getScoreColor(numericScore);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
      <p className="text-zinc-400 mb-2">Code Quality</p>

      <div className="w-32 h-32 mx-auto">
        <CircularProgressbar
          value={numericScore * 10}
          text={`${numericScore}/10`}
          styles={{
            path: {
              stroke: color,
            },
            text: {
              fill: color,
              fontSize: "16px",
              fontWeight: "bold",
            },
            trail: {
              stroke: "#27272a",
            },
          }}
        />
      </div>
    </div>
  );
};

export default ScoreCard;
