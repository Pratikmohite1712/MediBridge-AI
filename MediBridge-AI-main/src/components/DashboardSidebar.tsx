import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { NavLink } from "@/components/NavLink";
import {
  LayoutDashboard, Stethoscope, Calendar, FileText, Pill,
  AlertTriangle, Bell, LogOut, Users, UserCircle
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar
} from "@/components/ui/sidebar";

const patientMenu = [
  { name: "Dashboard", key: "nav.dashboard", path: "/patient-dashboard", icon: LayoutDashboard },
  { name: "Symptom Checker", key: "nav.symptomChecker", path: "/symptom-checker", icon: Stethoscope },
  { name: "Appointments", key: "nav.appointments", path: "/appointments", icon: Calendar },
  { name: "Health Records", key: "nav.healthRecords", path: "/health-records", icon: FileText },
  { name: "Medicines", key: "nav.medicines", path: "/medicines", icon: Pill },
  { name: "Emergency", key: "nav.emergency", path: "/emergency", icon: AlertTriangle },
  { name: "Notifications", key: "nav.notifications", path: "/notifications", icon: Bell },
];

const doctorMenu = [
  { name: "Dashboard", key: "nav.dashboard", path: "/doctor-dashboard", icon: LayoutDashboard },
  { name: "Appointments", key: "nav.appointments", path: "/appointments", icon: Calendar },
  { name: "Notifications", key: "nav.notifications", path: "/notifications", icon: Bell }
];

const DashboardSidebar = () => {
  const { logout } = useAuth();
  const { t } = useApp();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  
  const role = localStorage.getItem("role");
  const menuItems = role === "doctor" ? doctorMenu : patientMenu;

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.path}
                      end
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span>{t(item.key)}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{t("nav.logout")}</span>}
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default DashboardSidebar;
