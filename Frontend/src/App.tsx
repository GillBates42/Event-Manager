import { ColorModeProvider } from "@/providers/ColorModeProvider";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { EventsPage } from "@/pages/events/EventsPage";
import { TagsPage } from "@/pages/tags/TagsPage";
import { ParticipantsPage } from "@/pages/participants/ParticipantsPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { useMemo } from "react";

function App() {
  const queryClient = useMemo(() => new QueryClient(), []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" index element={<Navigate to="/events" />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/tags" element={<TagsPage />} />
            <Route path="/participants" element={<ParticipantsPage />} />
          </Routes>
        </BrowserRouter>
      </ColorModeProvider>
      <TanStackDevtools />
    </QueryClientProvider>
  );
}

export default App;
