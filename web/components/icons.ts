import { BarChart3, BookOpen, Briefcase, Building2, Bus, CheckSquare, ClipboardCheck, ClipboardList, Compass, FileText, GraduationCap, HardHat, HeartHandshake, History, Home, Inbox, Landmark, LayoutDashboard, ListChecks, Lock, MapPin, MessageSquareText, RefreshCw, Settings, ShieldCheck, Siren, SlidersHorizontal, Stamp, Target, Trash2, UserPlus, UserRound, Users, WifiOff, type LucideIcon } from "lucide-react";
import type { Role } from "@/lib/roles";

export const SCREEN_ICON: Record<string, LucideIcon> = {
  S02: LayoutDashboard, S03: History, S04: Users, S05: Settings, S06: BookOpen, S07: SlidersHorizontal, S08: RefreshCw, S09: MessageSquareText,
  S10: ClipboardList, S11: UserPlus, S12: Home, S13: Target, S14: Users, S15: CheckSquare, S16: MapPin, S17: WifiOff, S18: RefreshCw,
  S19: History, S20: ListChecks, S21: FileText, S22: Siren, S23: Building2, S24: Briefcase, S25: GraduationCap, S26: Bus, S27: CheckSquare,
  S28: Users, S29: Compass, S30: GraduationCap, S31: Target, S32: BarChart3, S33: BarChart3, S34: Siren, S36: Inbox,
  S37: Building2, S38: Lock, S39: UserRound, S40: FileText, S41: Briefcase, S42: History, S43: HeartHandshake, S44: UserPlus, S45: ClipboardCheck, S46: RefreshCw, S47: Trash2, S48: FileText, S49: History, S50: ShieldCheck, S51: UserRound, S52: HardHat, S53: BarChart3, S54: MapPin, S55: Inbox, S56: ClipboardList, S57: HeartHandshake, S58: Siren, S59: CheckSquare, S60: LayoutDashboard, S61: BarChart3, S62: Briefcase, S63: Stamp, S64: RefreshCw, S65: ShieldCheck,
};

export const ROLE_ICON: Record<Role, LucideIcon> = {
  admin: Settings, registration: UserPlus, alo: Stamp, supervisor: ShieldCheck, facilitation: FileText, department: Landmark, district: BarChart3,
  employment: Briefcase, employer: Building2, training: Bus, counsellor: GraduationCap, publisher: BookOpen, restricted: Lock, worker: HardHat,
};

export const GROUP_ICON: Record<string, LucideIcon> = { registrationReport: ClipboardList, grievance: MessageSquareText, board: HardHat, services: Users, ilac: Users };
