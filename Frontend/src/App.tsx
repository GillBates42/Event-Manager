import { useEffect, useState } from "react";

type EventsResponse = {
  items: unknown[];
  page: number;
  pageSize: number;
  total: number;
};

function App() {
  const [data, setData] = useState<EventsResponse | null>(null);

  useEffect(() => {
    fetch("http://localhost:3000/api/events")
      .then((res) => res.json())
      .then((json: EventsResponse) => setData(json))
      .catch(() => setData(null));
  }, []);

  return (
  <div>
    <h1>Eventplaner</h1>
    <p>Seite: {data?.page}</p>
    <p>Seitengröße: {data?.pageSize}</p>
    <p>Gesamt: {data?.total}</p>
  </div>
  );

}

export default App;
