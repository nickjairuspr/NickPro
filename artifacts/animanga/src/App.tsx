import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastProvider } from "@/components/shared/Toast";
import NotFound from "@/pages/not-found";

import { Home } from "./pages/Home";
import { AnimeBrowse } from "./pages/AnimeBrowse";
import { MangaBrowse } from "./pages/MangaBrowse";
import { AnimeDetail } from "./pages/AnimeDetail";
import { WatchAnime } from "./pages/WatchAnime";
import { MangaDetail } from "./pages/MangaDetail";
import { ReadManga } from "./pages/ReadManga";
import { Search } from "./pages/Search";
import { Bookmarks } from "./pages/Bookmarks";
import { Layout } from "./components/layout/Layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/anime" component={AnimeBrowse} />
        <Route path="/manga" component={MangaBrowse} />
        <Route path="/anime/:id" component={AnimeDetail} />
        <Route path="/watch/:animeId/:episodeId" component={WatchAnime} />
        <Route path="/manga/:id" component={MangaDetail} />
        <Route path="/read/:mangaId/:chapterId" component={ReadManga} />
        <Route path="/search" component={Search} />
        <Route path="/bookmarks" component={Bookmarks} />
        <Route path="/genre/anime/:genreId" component={AnimeBrowse} />
        <Route path="/genre/manga/:genreId" component={MangaBrowse} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ToastProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </ToastProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
