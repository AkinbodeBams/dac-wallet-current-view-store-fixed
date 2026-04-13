import React, { useState } from "react";
import {
  User,
  Mail,
  Phone,
  DollarSign,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Calendar,
  FileText,
  Shield,
  Star,
  Archive,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import useAdminDashboard from "../useAdminDashboard";
import { recoveryRequest } from "@/types/appTypes";

// Types matching your Prisma schema
type Status =
  | "unanswered"
  | "pending"
  | "in_progress"
  | "resolved"
  | "cancelled";

interface RecoveryselectedRecovery {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  type: string;
  estimatedAmount: string;
  description: string;
  status: Status;
  createdAt?: Date;
  updatedAt?: Date;
}

interface RecoveryselectedRecoveryTileProps {
  onView?: (selectedRecovery: recoveryRequest) => void;
  onEdit?: (selectedRecovery: recoveryRequest) => void;
  onDelete?: (id: string) => void;
  onUpdateStatus?: (id: string, newStatus: Status) => Promise<void>;
  onCopyEmail?: (email: string) => void;
  onCall?: (phone: string) => void;
  compact?: boolean;
  selected?: boolean;
  onSelect?: (id: string) => void;
  priority?: "low" | "medium" | "high" | "urgent";
}

const RecoveryselectedRecoveryTile: React.FC<
  RecoveryselectedRecoveryTileProps
> = ({
  onView,
  onEdit,
  onDelete,
  onUpdateStatus,
  onCopyEmail,
  onCall,
  compact = false,
  selected = false,
  onSelect,
  priority = "medium",
}) => {
  const [expanded, setExpanded] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const { selectedRecovery } = useAdminDashboard();
  const [showActions, setShowActions] = useState(false);

  if (!selectedRecovery) return <p>No recovery</p>;

  // Status configuration
  const statusConfig = {
    unanswered: {
      label: "Unanswered",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      icon: <AlertCircle className="w-4 h-4" />,
      badgeColor: "bg-red-500",
      progress: 10,
    },
    pending: {
      label: "Pending",
      color:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      icon: <Clock className="w-4 h-4" />,
      badgeColor: "bg-yellow-500",
      progress: 30,
    },
    in_progress: {
      label: "In Progress",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      icon: <RefreshCw className="w-4 h-4" />,
      badgeColor: "bg-blue-500",
      progress: 60,
    },
    resolved: {
      label: "Resolved",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      icon: <CheckCircle className="w-4 h-4" />,
      badgeColor: "bg-green-500",
      progress: 100,
    },
    cancelled: {
      label: "Cancelled",
      color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
      icon: <XCircle className="w-4 h-4" />,
      badgeColor: "bg-gray-500",
      progress: 0,
    },
  };

  // Priority configuration
  const priorityConfig = {
    low: {
      label: "Low",
      color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
      icon: <Star className="w-3 h-3" />,
      badgeColor: "bg-gray-400",
    },
    medium: {
      label: "Medium",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      icon: <Star className="w-3 h-3" />,
      badgeColor: "bg-blue-400",
    },
    high: {
      label: "High",
      color:
        "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      icon: <AlertTriangle className="w-3 h-3" />,
      badgeColor: "bg-orange-500",
    },
    urgent: {
      label: "Urgent",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      icon: <AlertTriangle className="w-3 h-3" />,
      badgeColor: "bg-red-600",
    },
  };

  const status = selectedRecovery?.status;
  const priorityLevel = priorityConfig[priority];

  // Format date
  const formatDate = (date: Date) => {
    const now = new Date();
    const selectedRecoveryDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - selectedRecoveryDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return selectedRecoveryDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year:
          selectedRecoveryDate.getFullYear() !== now.getFullYear()
            ? "numeric"
            : undefined,
      });
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Format amount
  const formatAmount = (amount: string) => {
    if (!amount) return "N/A";

    // Check if amount is a number
    const numAmount = parseFloat(amount.replace(/[^0-9.-]+/g, ""));
    if (!isNaN(numAmount)) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(numAmount);
    }

    return amount;
  };

  // Handle status update
  const handleStatusUpdate = async (newStatus: Status) => {
    if (!onUpdateStatus || selectedRecovery.status === newStatus) return;

    setIsUpdating(true);
    try {
      await onUpdateStatus(selectedRecovery.id, newStatus);
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setIsUpdating(false);
      setShowActions(false);
    }
  };

  // Copy email to clipboard
  const handleCopyEmail = () => {
    if (onCopyEmail) {
      onCopyEmail(selectedRecovery.email as string);
    } else {
      navigator.clipboard.writeText(selectedRecovery.email as string);
      // You could add a toast notification here
    }
  };

  // Handle phone call
  const handleCall = () => {
    if (onCall) {
      onCall(selectedRecovery.phone as string);
    } else if (selectedRecovery.phone) {
      window.location.href = `tel:${selectedRecovery.phone}`;
    }
  };

  // Get initials for avatar
  const getInitials = () => {
    return `${selectedRecovery.firstName.charAt(0)}${selectedRecovery.lastName.charAt(0)}`.toUpperCase();
  };

  // Get type badge color
  const getTypeColor = (type: string) => {
    const typeColors: Record<string, string> = {
      crypto:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
      wallet:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
      exchange:
        "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
      scam: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      hack: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
      default:
        "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
    };

    return typeColors[type.toLowerCase()] || typeColors.default;
  };

  // Truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Regular tile view
  return (
    <div
      className={`relative group border rounded-xl transition-all duration-200 hover:shadow-xl ${
        selected
          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md"
          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
      } bg-white dark:bg-gray-800 overflow-hidden`}
    >
      {/* Priority indicator stripe */}
      {/* <div className={`h-1 w-full ${priorityLevel.badgeColor}`} /> */}

      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">
                  {getInitials()}
                </span>
              </div>

              {/* Priority badge */}
              <div className="absolute -top-1 -right-1">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${priorityLevel.color}`}
                >
                  <span className="flex items-center">
                    {priorityLevel.icon}
                    <span className="ml-1">{priorityLevel.label}</span>
                  </span>
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {selectedRecovery.firstName} {selectedRecovery.lastName}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {selectedRecovery.email}
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  {/* <div className="flex items-center space-x-2">
                    <span
                      className={`px-3 py-1.5 rounded-full text-sm font-medium ${getTypeColor(selectedRecovery.type)}`}
                    >
                      {selectedRecovery.type}
                    </span>

                    <span
                      className={`px-3 py-1.5 rounded-full text-sm font-medium ${status.color}`}
                    >
                      <span className="flex items-center space-x-1.5">
                        {status.icon}
                        <span>{status.label}</span>
                      </span>
                    </span>
                  </div> */}

                  {onSelect && (
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onSelect(selectedRecovery.id)}
                      className="h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-sm">
                      {selectedRecovery.phone || "No phone provided"}
                    </span>
                    {selectedRecovery.phone && (
                      <button
                        onClick={handleCall}
                        className="ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        title="Call"
                      >
                        <Phone className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <DollarSign className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-sm font-medium">
                      {formatAmount(selectedRecovery.estimatedAmount)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                    <div>
                      {selectedRecovery.createdAt && (
                        <>
                          <span className="text-sm">
                            {formatDate(selectedRecovery.createdAt)}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-500 ml-2">
                            {formatTime(selectedRecovery.createdAt)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-sm">
                      {selectedRecovery.description.length > 100
                        ? "Long description"
                        : "Short description"}
                    </span>
                  </div>
                </div>

                <div>
                  {/* <div className="mb-2">
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                      <span>Recovery Progress</span>
                      <span className="font-medium">{status.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${status.badgeColor} transition-all duration-300`}
                        style={{ width: `${status.progress}%` }}
                      />
                    </div>
                  </div> */}

                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setExpanded(!expanded)}
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                    >
                      {expanded ? "Show less" : "Show details"}
                    </button>

                    <button
                      onClick={handleCopyEmail}
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
                  {selectedRecovery.description}
                </p>
                {selectedRecovery.description.length > 200 && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                  >
                    {expanded ? "Show less" : "Read more"}
                  </button>
                )}
              </div>

              {expanded && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Full Description
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {selectedRecovery.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onView?.(selectedRecovery)}
              className="flex items-center px-4 py-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium text-sm transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </button>

            <a
              href={`mailto:${selectedRecovery.email}`}
              className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-colors"
            >
              <Mail className="w-4 h-4 mr-2" />
              Reply via Email
            </a>

            {selectedRecovery.phone && (
              <button
                onClick={handleCall}
                className="flex items-center px-4 py-2 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg font-medium text-sm transition-colors"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call Client
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              {/* <button
                onClick={() => setShowActions(!showActions)}
                className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-300 transition-colors"
              >
                <MoreVertical className="w-4 h-4 mr-2" />
                Actions
              </button> */}

              {showActions && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10">
                  <div className="py-2">
                    <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Update Status
                    </div>

                    {Object.entries(statusConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() => handleStatusUpdate(key as Status)}
                        disabled={isUpdating || selectedRecovery.status === key}
                        className={`flex items-center w-full px-4 py-2 text-sm ${
                          selectedRecovery.status === key
                            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full mr-3 ${config.badgeColor}`}
                        />
                        {config.label}
                        {selectedRecovery.status === key && (
                          <CheckCircle className="w-4 h-4 ml-auto text-blue-500" />
                        )}
                      </button>
                    ))}

                    <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>

                    {onEdit && (
                      <button
                        onClick={() => onEdit(selectedRecovery)}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Edit className="w-4 h-4 mr-3" />
                        Edit Details
                      </button>
                    )}

                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(selectedRecovery.id)
                      }
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Copy className="w-4 h-4 mr-3" />
                      Copy selectedRecovery ID
                    </button>

                    {onDelete && (
                      <>
                        <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                        <button
                          onClick={() => onDelete(selectedRecovery.id)}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4 mr-3" />
                          Delete selectedRecovery
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecoveryselectedRecoveryTile;
