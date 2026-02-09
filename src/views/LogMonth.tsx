import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { eachDayOfInterval, endOfMonth, format, parse, startOfMonth } from "date-fns";
import { getEntry, upsertEntry } from "../storage/db";

function clampScore(n: number) {
  if (!Number.isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export default function LogMonth() {
  const { yyyymm } = useParams<{ yyyymm: string }>();
  const navigate = useNavigate();

  const monthKey = yyyymm ?? format(new Date(), "yyyy-MM");
  const monthDate = useMemo(() => parse(monthKey + "-01", "yyyy-MM-dd", new Date()), [monthKey]);

  const days = useMemo(() => {
    return eachDayOfInterval({
      start: startOfMonth(monthDate),
      end: endOfMonth(monthDate),
    });
  }, [monthDate]);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  // 強引だけどMVPならこれでOK（入力のたびに保存 → 状態も更新）
  const [, force] = useState(0);
  const refresh = () => force(x => x + 1);

  const goMonth = (diff: number) => {
    const d = new Date(monthDate);
    d.setMonth(d.getMonth() + diff);
    navigate(`/log/${format(d, "yyyy-MM")}`);
  };

  return (
    <div className="page">
      <div className="topRow">
        <button className="ghost" onClick={() => navigate("/")}>←</button>
        <h2 className="title2">{monthKey}</h2>
        <div className="topActions">
          <button className="ghost" onClick={() => goMonth(-1)}>◀</button>
          <button className="ghost" onClick={() => goMonth(1)}>▶</button>
        </div>
      </div>

      <div className="list">
        {days.map(d => {
          const dateStr = format(d, "yyyy-MM-dd");
          const entry = getEntry(dateStr) ?? { date: dateStr, score: 50, good: "", bad: "" };
          const isToday = dateStr === todayStr;

          return (
            <div key={dateStr} className={`row ${isToday ? "today" : ""}`}>
              <div className="left">
                <div className="date">{format(d, "M/d (EEE)")}</div>

                <div className="scoreLine">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={entry.score}
                    onChange={(e) => {
                      upsertEntry({
                        date: dateStr,
                        score: clampScore(Number(e.target.value)),
                        good: entry.good,
                        bad: entry.bad,
                      });
                      refresh();
                    }}
                  />
                  <div className="scoreVal">{entry.score}</div>
                </div>
              </div>

              <div className="right">
                <textarea
                  className="ta"
                  placeholder="良かった部分（文字制限なし）"
                  value={entry.good}
                  onChange={(e) => {
                    upsertEntry({
                      date: dateStr,
                      score: clampScore(entry.score),
                      good: e.target.value,
                      bad: entry.bad,
                    });
                    refresh();
                  }}
                />
                <textarea
                  className="ta"
                  placeholder="悪かった部分（文字制限なし）"
                  value={entry.bad}
                  onChange={(e) => {
                    upsertEntry({
                      date: dateStr,
                      score: clampScore(entry.score),
                      good: entry.good,
                      bad: e.target.value,
                    });
                    refresh();
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
