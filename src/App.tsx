import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import StartupPrograms from "./pages/StartupPrograms";
import StartupProgramDetail from "./pages/StartupProgramDetail";
import Resources from "./pages/Resources";
import Subscription from "./pages/Subscription";
import Auth from "./pages/Auth";
import Items from "./pages/Items";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthNav from "./components/AuthNav";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthNav />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/startup-programs" element={<StartupPrograms />} />
              <Route path="/startup-programs/:slug" element={<StartupProgramDetail />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/subscription" element={<Subscription />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/signup" element={<Signup />} />
              <Route 
                path="/items" 
                element={
                  <ProtectedRoute>
                    <Items />
                  </ProtectedRoute>
                } 
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
