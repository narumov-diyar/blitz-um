import { LineLimitedText } from "../LineLimitedBlock";
import Spinner from "./Spinner";

export default function ConnectingScreen() {
  return (
    <div className="blitz blitz-center blitz-service">
      <Spinner color="var(--clr-blue)" />
      <LineLimitedText as="h1" className="blitz-stage-title" lines={1}>Подключаемся к игре…</LineLimitedText>
      <LineLimitedText as="p" className="blitz-hand-sub" lines={1}>секундочку, ищем комнату</LineLimitedText>
    </div>
  );
}
