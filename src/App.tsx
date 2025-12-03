import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider as DescopeAuthProvider } from '@descope/react-sdk';
import { AuthProvider } from "@/contexts/AuthContext";
import { TransactionsProvider } from "@/contexts/TransactionsContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import TopUp from "./pages/TopUp";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <DescopeAuthProvider
        projectId={import.meta.env.VITE_DESCOPE_PROJECT_ID}
        persistTokens={true}
        sessionTokenViaCookie={false}
        storeLastAuthenticatedUser={true}
      >
        <AuthProvider>
          <TransactionsProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/top-up" element={<TopUp />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/admin" element={<Admin />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TransactionsProvider>
        </AuthProvider>
      </DescopeAuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
