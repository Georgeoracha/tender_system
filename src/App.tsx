import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reception from "./pages/modules/Reception";
import Tenders from "./pages/modules/Tenders";
import Vendors from "./pages/modules/Vendors";
import Submissions from "./pages/modules/Submissions";
import Evaluation from "./pages/modules/Evaluation";
import Reports from "./pages/modules/Reports";
import Settings from "./pages/modules/Settings";
import RecentTenders from "./pages/modules/RecentTenders";
import NotFound from "./pages/NotFound";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/reception" element={<Reception />} />
          <Route path="/dashboard/tenders" element={<Tenders />} />
          <Route path="/dashboard/vendors" element={<Vendors />} />
          <Route path="/dashboard/submissions" element={<Submissions />} />
          <Route path="/dashboard/evaluation" element={<Evaluation />} />
          <Route path="/dashboard/reports" element={<Reports />} />
          <Route path="/dashboard/recent-tenders" element={<RecentTenders />} />
          <Route path="/dashboard/settings" element={<Settings />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
