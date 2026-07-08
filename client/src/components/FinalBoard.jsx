import { useMemo } from "react";
import { initial, avatarColor, RANK_COLORS } from "../theme";
import { plural } from "../utils";
import Icon from "./Icon";
import LineLimitedBlock from "./LineLimitedBlock";

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const GOLD = { barH: 170, barBg: RANK_COLORS[0], av: 64, avFont: 26, num: 46, numFont: 24, w: 180, scoreColor: RANK_COLORS[0], crown: true };
const SILVER = { barH: 120, barBg: RANK_COLORS[1], av: 58, avFont: 24, num: 40, numFont: 20, w: 170, scoreColor: "#cfe8d8" };
const BRONZE = { barH: 92, barBg: RANK_COLORS[2], av: 54, avFont: 22, num: 38, numFont: 18, w: 170, scoreColor: "#cfe8d8" };

function Crown({ size = 34 }) {
  return <img className="blitz-ic-img" src="/icons/crown.svg" width={size} height={size} alt="" />;
}

function makeConfetti() {
  const cols = ["#2B5BFF", "#16B364", "#F59E0B", "#8B5CF6", "#EF4444", "#FFD84D"];
  return Array.from({ length: 26 }, (_, i) => ({
    left: Math.round(Math.random() * 96) + 2,
    size: 10 + Math.round(Math.random() * 5),
    color: cols[i % cols.length],
    round: i % 3 === 0,
    dur: (2.5 + Math.random() * 1).toFixed(2),
    delay: (Math.random() * 3).toFixed(2),
  }));
}

function PodiumCol({ player, rank, meta }) {
  return (
    <div className="blitz-pod-col" style={{ minWidth: meta.w }}>
      {meta.crown && <Crown />}
      <div className="blitz-pod-av" style={{ width: meta.av, height: meta.av, fontSize: meta.avFont, background: avatarColor(player.nickname), marginTop: meta.crown ? 4 : 0 }}>
        {initial(player.nickname)}
      </div>
      <div className="blitz-pod-name" style={{ fontSize: meta.crown ? 18 : 16 }}>{player.nickname}</div>
      <div className="blitz-pod-score" style={{ color: meta.scoreColor, fontSize: 14 }}>{fmt(player.score)}</div>
      <div className="blitz-pod-bar" style={{ height: meta.barH, background: meta.barBg, paddingTop: 12 }}>
        <div className="blitz-pod-num" style={{ width: meta.num, height: meta.num, fontSize: meta.numFont }}>{rank}</div>
      </div>
    </div>
  );
}

function HostFinal({ players, subtitle, children }) {
  const confetti = useMemo(makeConfetti, []);
  const [first, second, third, ...rest] = players;
  const cols = [
    { player: second, rank: 2, meta: SILVER },
    { player: first, rank: 1, meta: GOLD },
    { player: third, rank: 3, meta: BRONZE },
  ].filter((c) => c.player);

  return (
    <div className="blitz-fin-host">
      {confetti.map((c, i) => (
        <span key={i} className="blitz-confetti" style={{ left: `${c.left}%`, width: c.size, height: c.size, background: c.color, borderRadius: c.round ? "50%" : 3, animation: `blitzFall ${c.dur}s linear ${c.delay}s infinite` }} />
      ))}
      <div className="blitz-fin-h1"><Icon name="trophy" size={34} color="#FFD84D" />Итоги игры</div>
      <LineLimitedBlock className="blitz-fin-hsub" lines={2}>{subtitle}</LineLimitedBlock>

      <div className="blitz-pod">
        {cols.map((c) => <PodiumCol key={c.rank} player={c.player} rank={c.rank} meta={c.meta} />)}
      </div>

      {rest.length > 0 && (
        <div className="blitz-fin-hlist">
          {rest.map((p, i) => (
            <div key={i} className="blitz-fin-hpill">
              <span className="blitz-fin-hpill__rank">{i + 4}</span>
              <span className="blitz-fin-hpill__av" style={{ background: avatarColor(p.nickname) }}>{initial(p.nickname)}</span>
              <b>{p.nickname}</b>
              <span className="sc">{fmt(p.score)}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 24, zIndex: 1 }}>{children}</div>
    </div>
  );
}

function PlayerFinal({ players, me, children }) {
  const myIdx = players.findIndex((p) => p.nickname === me);
  const my = players[myIdx];
  const myRank = myIdx + 1;
  const top = players.slice(0, 3);
  const isWinner = myRank === 1;
  const myPlace = `${myRank} место из ${players.length}`;

  return (
    <div className="blitz blitz-center">
      <div className="blitz-fin-wrap">
        {my && (
          <div className="blitz-fin-me">
            {isWinner && <Crown size={56} />}
            <h1 className="blitz-fin-me__title">{isWinner ? "Вы победили!" : "Хорошая игра!"}</h1>
            <div className="blitz-fin-me__place">{myPlace}</div>
            <div className="blitz-fin-me__pts">{fmt(my.score)} {plural(my.score, "очко", "очка", "очков")}</div>
          </div>
        )}

        <div className="blitz-fin-top">
          <span className="blitz-mark">Топ игроков</span>
          <div className="blitz-fin-list">
            {top.map((p, i) => {
              const isMe = i === myIdx;
              return (
                <div key={i} className={`blitz-fin-row${isMe ? " me" : ""}`} style={{ "--i": i }}>
                  <div className="blitz-fin-rank" style={{ background: RANK_COLORS[i] }}>{i + 1}</div>
                  <div className="blitz-fin-av" style={{ background: avatarColor(p.nickname) }}>{initial(p.nickname)}</div>
                  <div className="blitz-fin-name">
                    <span className="blitz-fin-name__dock">
                      <span className="blitz-fin-name__text">{p.nickname}</span>
                      {isMe && <span className="blitz-fin-you">· вы</span>}
                    </span>
                  </div>
                  <div className="blitz-fin-score" style={{ color: i === 0 ? "var(--clr-green)" : "var(--clr-muted)" }}>{fmt(p.score)}</div>
                </div>
              );
            })}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function FinalBoard({ players, subtitle, children, host, me }) {
  return host
    ? <HostFinal players={players} subtitle={subtitle}>{children}</HostFinal>
    : <PlayerFinal players={players} me={me}>{children}</PlayerFinal>;
}
