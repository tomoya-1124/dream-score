import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { getMonthAverage } from "../storage/db";

export default function Home() {
  const navigate = useNavigate();
  const now = new Date();
  const yyyymm = format(now, "yyyy-MM");

  const avg = getMonthAverage(yyyymm);

  return (
    <div className="page">
      <h1 className="title">Dream Score</h1>

      <div className="card">
        <div className="label">今月の平均スコア</div>
        <div className="bigScore">{avg ?? "—"}</div>
        <div className="sub">
          {avg == null ? "まだ記録がありません" : `${yyyymm} 集計`}
        </div>
      </div>

      <button className="primary" onClick={() => navigate(`/log/${yyyymm}`)}>
        夢(悪夢)の記録を行う
      </button>
    </div>
  );
}
