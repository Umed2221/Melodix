import { useEffect, useState } from 'react';

function resolveGreeting(date: Date) {
  const hour = Number(
    new Intl.DateTimeFormat('ru-RU', {
      hour: 'numeric',
      hour12: false,
    }).format(date),
  );

  if (hour < 6) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

export function useGreeting() {
  const [greeting, setGreeting] = useState(() => resolveGreeting(new Date()));

  useEffect(() => {
    const updateGreeting = () => setGreeting(resolveGreeting(new Date()));
    updateGreeting();

    const intervalId = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return greeting;
}
