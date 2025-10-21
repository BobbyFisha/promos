import {
  Shield,
  Tv,
  Music,
  Brain,
  Package,
  Calendar,
  Mail,
  Settings,
  Download,
  Upload,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  TrendingUp,
  Home,
  List,
  BarChart3,
  X,
  ArrowLeft,
  Check,
} from "lucide-react"

export const Icons = {
  // Categories
  VPN: Shield,
  Streaming: Tv,
  Music: Music,
  AI: Brain,
  Other: Package,

  // Navigation
  Calendar,
  Mail,
  Settings,
  Home,
  List,
  BarChart: BarChart3,
  X,
  ArrowLeft,

  // Actions
  Download,
  Upload,
  Plus,
  Edit,
  Trash: Trash2,
  Search,
  Filter,
  Check,

  // Status
  Alert: AlertCircle,
  Success: CheckCircle,
  Error: XCircle,
  Clock,

  // Misc
  DollarSign,
  TrendingUp,
}

export function getCategoryIcon(category: string) {
  switch (category) {
    case "VPN":
      return Icons.VPN
    case "Streaming":
      return Icons.Streaming
    case "Music":
      return Icons.Music
    case "AI":
      return Icons.AI
    default:
      return Icons.Other
  }
}

export function getServiceIcon(serviceName: string) {
  // Map specific services to their category icons
  // VPN services
  if (
    serviceName.includes("VPN") ||
    serviceName.includes("Nord") ||
    serviceName.includes("Surfshark") ||
    serviceName.includes("Proton") ||
    serviceName.includes("Express") ||
    serviceName.includes("CyberGhost")
  ) {
    return Icons.VPN
  }

  // Streaming services
  if (
    serviceName.includes("Netflix") ||
    serviceName.includes("Disney") ||
    serviceName.includes("Hulu") ||
    serviceName.includes("Prime") ||
    serviceName.includes("HBO") ||
    serviceName.includes("Paramount") ||
    serviceName.includes("Discovery") ||
    serviceName.includes("Peacock") ||
    serviceName.includes("Apple TV")
  ) {
    return Icons.Streaming
  }

  // Music services
  if (
    serviceName.includes("Spotify") ||
    serviceName.includes("Apple Music") ||
    serviceName.includes("YouTube Music") ||
    serviceName.includes("Amazon Music") ||
    serviceName.includes("TIDAL") ||
    serviceName.includes("Deezer") ||
    serviceName.includes("Qobuz") ||
    serviceName.includes("IDAGIO")
  ) {
    return Icons.Music
  }

  // AI services
  if (
    serviceName.includes("AI") ||
    serviceName.includes("GPT") ||
    serviceName.includes("OpenAI") ||
    serviceName.includes("DALL") ||
    serviceName.includes("Jasper") ||
    serviceName.includes("Nexos") ||
    serviceName.includes("CoLoop") ||
    serviceName.includes("Claude") ||
    serviceName.includes("Gemini")
  ) {
    return Icons.AI
  }

  // Default to Other category
  return Icons.Other
}
