import { ColorModeProvider } from "@/providers/ColorModeProvider";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { EventsPage } from "@/pages/events/EventsPage";
import { TagsPage } from "@/pages/tags/TagsPage";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { useMemo } from "react";

function App() {
  // QueryClient mit useMemo optimieren
  const queryClient = useMemo(() => new QueryClient(), []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" index element={<Navigate to="/events" />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/tags" element={<TagsPage />} />
            {/* Weitere Routes kommen hier */}
          </Routes>
        </BrowserRouter>
      </ColorModeProvider>
      <TanStackDevtools />
    </QueryClientProvider>
  );
}

export default App;
