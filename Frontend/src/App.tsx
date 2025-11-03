import { useEffect, useState } from "react";

interface Event {
  id: number;
  title: string;
  date: string;
}

function App() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    fetch("http://localhost:3000/events")
      .then((res) => res.json())
      .then((data) => setEvents(data));
  }, []);

  return (
    <div>
      <h1>Eventplaner</h1>
      <ul>
        {events.map((e) => (
          <li key={e.id}>
            {e.title} - {e.date}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
