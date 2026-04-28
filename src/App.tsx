import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PlayerProvider } from "@/contexts/PlayerContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppSidebar, MobileNav } from "@/components/AppSidebar";
import { PlayerBar } from "@/components/PlayerBar";
import { AIChatWidget } from "@/components/AIChatWidget";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import HomePage from "@/pages/HomePage";
import SearchPage from "@/pages/SearchPage";
import LibraryPage from "@/pages/LibraryPage";
import ProfilePage from "@/pages/ProfilePage";
import ClipsPage from "@/pages/ClipsPage";
import RecommendationsPage from "@/pages/RecommendationsPage";
import ArtistProfilePage from "@/pages/ArtistProfilePage";
import AuthPage from "@/pages/AuthPage";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

function AppLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/auth" element={user ? <Navigate to="/" /> : <AuthPage />} />
      <Route path="*" element={
        <PlayerProvider>
          <div className="flex h-screen overflow-hidden relative">
            <AnimatedBackground />
            <AppSidebar />
            <main className="flex-1 overflow-y-auto relative z-10 pb-[9rem] md:pb-0">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/clips" element={<ClipsPage />} />
                <Route path="/recommendations" element={<RecommendationsPage />} />
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/artists/:artistId" element={<ArtistProfilePage />} />
                <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/auth" />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
          <MobileNav />
          <PlayerBar />
          <AIChatWidget />
        </PlayerProvider>
      } />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <HashRouter>
          <AppLayout />
        </HashRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
