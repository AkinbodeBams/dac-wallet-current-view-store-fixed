import React, { useState } from "react";
import {
  Mail,
  Phone,
  User,
  Clock,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreVertical,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Star,
  Eye,
  Edit,
  Trash2,
  Archive,
} from "lucide-react";
import { consultations } from "@/types/appTypes";
import { useAppStore } from "@/store/useApp";

interface ConsultationTileProps {
  onView?: (consultation: consultations) => void;
  onEdit?: (consultation: consultations) => void;
  onDelete?: (id: string) => void;
  onStatusChange?: (
    id: string,
    newStatus: consultations["status"],
  ) => Promise<void>;
  onCopyEmail?: (email: string) => void;
  onCall?: (phone: string) => void;
  compact?: boolean;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

const ConsultationTile: React.FC<ConsultationTileProps> = ({
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  onCopyEmail,
  onCall,
  compact = false,
  selected = false,
  onSelect,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const { selectedConsultation } = useAppStore();
  function EmptyState() {
    return (
      <div className="p-5 text-center text-gray-500">
        <div className="mb-2">👤</div>
        <p>No user selected</p>
        <p className="text-sm">Select a user to view their information</p>
      </div>
    );
  }

  if (!selectedConsultation) {
    return <EmptyState />;
  }
  // Status configuration
  const statusConfig = {
    pending: {
      label: "Pending",
      color:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
      icon: <Clock className="w-4 h-4" />,
      badgeColor: "bg-yellow-500",
    },
    unanswered: {
      label: "Unanswered",
      color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      icon: <AlertCircle className="w-4 h-4" />,
      badgeColor: "bg-red-500",
    },
    answered: {
      label: "Answered",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
      icon: <MessageSquare className="w-4 h-4" />,
      badgeColor: "bg-blue-500",
    },
    finished: {
      label: "Finished",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      icon: <CheckCircle className="w-4 h-4" />,
      badgeColor: "bg-green-500",
    },
    canceled: {
      label: "Canceled",
      color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
      icon: <XCircle className="w-4 h-4" />,
      badgeColor: "bg-gray-500",
    },
  };

  const status =
    statusConfig[
      selectedConsultation.status as
        | "finished"
        | "pending"
        | "answered"
        | "unanswered"
        | "canceled"
    ];

  // Format date
  const formatDate = (date: Date) => {
    const now = new Date();
    const consultationDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - consultationDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return consultationDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year:
          consultationDate.getFullYear() !== now.getFullYear()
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

  // Handle status update
  const handleStatusUpdate = async (newStatus: consultations["status"]) => {
    if (!onStatusChange || selectedConsultation.status === newStatus) return;

    setIsUpdating(true);
    try {
      await onStatusChange(selectedConsultation.id, newStatus);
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
      onCopyEmail(selectedConsultation.email);
    } else {
      navigator.clipboard.writeText(selectedConsultation.email);
      // You could add a toast notification here
    }
  };

  // Handle phone call
  const handleCall = () => {
    if (onCall) {
      onCall(selectedConsultation.phone);
    } else if (selectedConsultation.phone) {
      window.location.href = `tel:${selectedConsultation.phone}`;
    }
  };

  // Truncate text
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  if (compact) {
    return (
      <div
        className={`relative group border rounded-lg transition-all duration-200 hover:shadow-lg ${
          selected
            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
            : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
        } bg-white dark:bg-gray-800`}
      >
        {onSelect && (
          <div className="absolute top-3 left-3">
            <input
              type="checkbox"
              checked={selected}
              onChange={() => onSelect(selectedConsultation.id)}
              className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
            />
          </div>
        )}

        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {selectedConsultation.name}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}
                    >
                      <span className="flex items-center space-x-1">
                        {status.icon}
                        <span>{status.label}</span>
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                    <span className="flex items-center">
                      <Mail className="w-3 h-3 mr-1" />
                      <span className="truncate max-w-[120px]">
                        {selectedConsultation.email}
                      </span>
                    </span>

                    {selectedConsultation.phone && (
                      <span className="flex items-center">
                        <Phone className="w-3 h-3 mr-1" />
                        <span>{selectedConsultation.phone}</span>
                      </span>
                    )}

                    <span className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{formatDate(selectedConsultation.createdAt)}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                  {selectedConsultation.description}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 ml-4">
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {expanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowActions(!showActions)}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showActions && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                    <div className="py-1">
                      {onView && (
                        <button
                          onClick={() => onView(selectedConsultation)}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </button>
                      )}

                      <button
                        onClick={handleCopyEmail}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Email
                      </button>

                      {selectedConsultation.phone && (
                        <button
                          onClick={handleCall}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          Call Now
                        </button>
                      )}

                      <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                      <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                        Change Status:
                      </div>

                      {Object.entries(statusConfig).map(([key, config]) => (
                        <button
                          key={key}
                          onClick={() =>
                            handleStatusUpdate(key as consultations["status"])
                          }
                          disabled={
                            isUpdating || selectedConsultation.status === key
                          }
                          className={`flex items-center w-full px-4 py-2 text-sm ${
                            selectedConsultation.status === key
                              ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                              : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full mr-2 ${config.badgeColor}`}
                          />
                          {config.label}
                        </button>
                      ))}

                      <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                      {onEdit && (
                        <button
                          onClick={() => onEdit(selectedConsultation)}
                          className="flex items-center w-full px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </button>
                      )}

                      {onDelete && (
                        <button
                          onClick={() => onDelete(selectedConsultation.id)}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {expanded && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                    Description
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {selectedConsultation.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Submitted
                    </h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(selectedConsultation.createdAt)} at{" "}
                      {formatTime(selectedConsultation.createdAt)}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                      Status
                    </h4>
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-2 h-2 rounded-full ${status.badgeColor}`}
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {status.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={handleCopyEmail}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Email
                  </button>

                  <a
                    href={`mailto:${selectedConsultation.email}`}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-medium"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Reply
                  </a>

                  {onView && (
                    <button
                      onClick={() => onView(selectedConsultation)}
                      className="flex-1 flex items-center justify-center px-3 py-2 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-sm font-medium"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Regular tile view
  return (
    <div
      className={`relative h-96 group border rounded-xl transition-all duration-200 hover:shadow-xl ${
        selected
          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md"
          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
      } bg-white dark:bg-gray-800 overflow-auto`}
    >
      {/* Status indicator stripe */}
      <div className={`h-1 w-full ${status.badgeColor}`} />

      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4 flex-1">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                <User className="w-7 h-7 text-white" />
              </div>

              {/* Priority indicator (example) */}
              {selectedConsultation.status === "unanswered" && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <Star className="w-3 h-3 text-white fill-white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {selectedConsultation.name}
                </h3>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-3 py-1.5 rounded-full text-sm font-medium ${status.color}`}
                  >
                    <span className="flex items-center space-x-1.5">
                      {status.icon}
                      <span>{status.label}</span>
                    </span>
                  </span>

                  {onSelect && (
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onSelect(selectedConsultation.id)}
                      className="h-5 w-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
                    <a
                      href={`mailto:${selectedConsultation.email}`}
                      className="text-sm hover:text-blue-600 dark:hover:text-blue-400 truncate"
                    >
                      {selectedConsultation.email}
                    </a>
                    <button
                      onClick={handleCopyEmail}
                      className="ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      title="Copy email"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>

                  {selectedConsultation.phone && (
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                      <a
                        href={`tel:${selectedConsultation.phone}`}
                        className="text-sm hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        {selectedConsultation.phone}
                      </a>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                    <div>
                      <span className="text-sm">
                        {formatDate(selectedConsultation.createdAt)}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-500 ml-2">
                        {formatTime(selectedConsultation.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="text-sm">
                      {selectedConsultation.description.length > 100
                        ? "Long message"
                        : "Short message"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
                  {selectedConsultation.description}
                </p>
                {selectedConsultation.description.length > 200 && (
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
                    Full Message
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {selectedConsultation.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            {/* <button
              onClick={() => onView?.(selectedConsultation)}
              className="flex items-center px-4 py-2 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium text-sm transition-colors"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </button> */}

            <a
              href={`mailto:${selectedConsultation.email}`}
              className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-colors"
            >
              <Mail className="w-4 h-4 mr-2" />
              Reply via Email
            </a>

            {selectedConsultation.phone && (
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
              <button
                onClick={() => setShowActions(!showActions)}
                className="flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-300 transition-colors"
              >
                <MoreVertical className="w-4 h-4 mr-2" />
                Actions
              </button>

              {showActions && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10">
                  <div className="py-2">
                    <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Change Status
                    </div>

                    {Object.entries(statusConfig).map(([key, config]) => (
                      <button
                        key={key}
                        onClick={() =>
                          handleStatusUpdate(key as consultations["status"])
                        }
                        disabled={
                          isUpdating || selectedConsultation.status === key
                        }
                        className={`flex items-center w-full px-4 py-2 text-sm ${
                          selectedConsultation.status === key
                            ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        } ${isUpdating ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full mr-3 ${config.badgeColor}`}
                        />
                        {config.label}
                        {selectedConsultation.status === key && (
                          <CheckCircle className="w-4 h-4 ml-auto text-blue-500" />
                        )}
                      </button>
                    ))}

                    <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>

                    {onEdit && (
                      <button
                        onClick={() => onEdit(selectedConsultation)}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        <Edit className="w-4 h-4 mr-3" />
                        Edit Details
                      </button>
                    )}

                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(selectedConsultation.id)
                      }
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Copy className="w-4 h-4 mr-3" />
                      Copy ID
                    </button>

                    {onDelete && (
                      <>
                        <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                        <button
                          onClick={() => onDelete(selectedConsultation.id)}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4 mr-3" />
                          Delete Consultation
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

export default ConsultationTile;
