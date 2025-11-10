import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  ClipboardCheck, 
  FileStack,
  BarChart3,
  Settings,
  UserCircle,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { title: "Reception", icon: UserCircle, path: "/dashboard/reception" },
  { title: "Tender Management", icon: FileText, path: "/dashboard/tenders" },
  { title: "Vendor Management", icon: Users, path: "/dashboard/vendors" },
  { title: "Submissions", icon: FileStack, path: "/dashboard/submissions" },
  { title: "Evaluation", icon: ClipboardCheck, path: "/dashboard/evaluation" },
  { title: "Reports", icon: BarChart3, path: "/dashboard/reports" },
  // use kebab-case route to match common routing conventions and the RecentTenders component
  { title: "Recent Tenders", icon: FileStack, path: "/dashboard/recent-tenders" },
  { title: "Settings", icon: Settings, path: "/dashboard/settings" },
];

export const DashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside 
      className={cn(
        "h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 fixed left-0 top-0 z-40",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-sidebar-primary" />
            <h1 className="text-lg font-bold text-sidebar-foreground">AMSOL LTD</h1>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                    "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    isActive && "bg-sidebar-accent text-sidebar-primary font-semibold"
                  )
                }
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span>{item.title}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <NavLink to="/">
          <Button
            variant="ghost"
            className={cn(
              "w-full text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              collapsed ? "px-0" : "justify-start"
            )}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="ml-3">Logout</span>}
          </Button>
        </NavLink>
      </div>
    </aside>
  );
};
