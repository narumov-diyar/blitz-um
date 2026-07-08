import { useEffect, useRef, useState } from "react";

export function useCountdown() {
  const [timeLeft, setTimeLeft] = useState(0);
  const ref = useRef(null);

  const stop = () => clearInterval(ref.current);

  const start = (seconds) => {
    stop();
    setTimeLeft(seconds);
    ref.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stop();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  useEffect(() => stop, []);

  return { timeLeft, start, stop };
}
