import React, { useState } from "react";
import {
  Mail,
  Phone,
  User,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  DollarSign,
  Filter,
  Download,
  Eye,
  MoreVertical,
} from "lucide-react";

// Types matching your Prisma schema
type Status = "PENDING" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";

interface Consultation {
  id: string;
  name: string;
  email: string;
  status: Status;
  phone: string;
  description: string;
  createdAt?: Date;
}

interface Recovery {
  id: string;
  type: string;
  email: string;
  status: Status;
  phone: string;
  description: string;
  firstName: string;
  lastName: string;
  estimatedAmount: string;
  createdAt?: Date;
}

type ConsultationRecord = Consultation | Recovery;

interface ConsultationsTableProps {
  data: ConsultationRecord[];
  isLoading?: boolean;
  onViewDetails?: (record: ConsultationRecord) => void;
  onUpdateStatus?: (id: string, newStatus: Status) => Promise<void>;
  onExport?: () => void;
}

const ConsultationsTable: React.FC<ConsultationsTableProps> = ({
  data,
  isLoading = false,
  onViewDetails,
  onUpdateStatus,
  onExport,
}) => {
  const [statusFilter, setStatusFilter] = useState<Status | "ALL">("ALL");
  const [typeFilter, setTypeFilter] = useState<
    "ALL" | "CONSULTATION" | "RECOVERY"
  >("ALL");
  const [selectedRecord, setSelectedRecord] =
    useState<ConsultationRecord | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Filter data based on selected filters
  const filteredData = data.filter((record) => {
    const statusMatch =
      statusFilter === "ALL" || record.status === statusFilter;

    const isRecovery = "type" in record;
    const typeMatch =
      typeFilter === "ALL" ||
      (typeFilter === "RECOVERY" && isRecovery) ||
      (typeFilter === "CONSULTATION" && !isRecovery);

    return statusMatch && typeMatch;
  });

  // Determine record type
  const getRecordType = (record: ConsultationRecord): string => {
    return "type" in record ? "Recovery" : "Consultation";
  };

  // Get status badge styling
  const getStatusBadge = (status: Status) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";

    switch (status) {
      case "PENDING":
        return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300`;
      case "IN_PROGRESS":
        return `${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300`;
      case "RESOLVED":
        return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300`;
      case "CANCELLED":
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300`;
    }
  };

  // Get status icon
  const getStatusIcon = (status: Status) => {
    switch (status) {
      case "PENDING":
        return <Clock className="w-4 h-4" />;
      case "IN_PROGRESS":
        return <AlertCircle className="w-4 h-4" />;
      case "RESOLVED":
        return <CheckCircle className="w-4 h-4" />;
      case "CANCELLED":
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  // Handle status update
  const handleStatusUpdate = async (id: string, currentStatus: Status) => {
    if (!onUpdateStatus) return;

    const statusOrder: Status[] = [
      "PENDING",
      "IN_PROGRESS",
      "RESOLVED",
      "CANCELLED",
    ];
    const currentIndex = statusOrder.indexOf(currentStatus);
    const nextIndex = (currentIndex + 1) % statusOrder.length;
    const newStatus = statusOrder[nextIndex];

    try {
      setIsUpdating(true);
      await onUpdateStatus(id, newStatus);
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-12">
        <Mail className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          No consultations or recovery requests found
        </p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
          New requests will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Filter by:
            </span>
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Types</option>
            <option value="CONSULTATION">Consultations</option>
            <option value="RECOVERY">Recovery</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as Status | "ALL")}
            className="px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {/* Export Button */}
        {onExport && (
          <button
            onClick={onExport}
            className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-colors"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.map((record) => {
                const isRecovery = "type" in record;
                const name = isRecovery
                  ? `${record.firstName} ${record.lastName}`
                  : record.name;

                return (
                  <tr
                    key={record.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    {/* Type Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div
                          className={`flex items-center justify-center w-8 h-8 rounded-full mr-3 ${
                            isRecovery
                              ? "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
                              : "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          {isRecovery ? (
                            <DollarSign className="w-4 h-4" />
                          ) : (
                            <MessageSquare className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <span
                            className={`text-sm font-medium ${
                              isRecovery
                                ? "text-purple-700 dark:text-purple-300"
                                : "text-blue-700 dark:text-blue-300"
                            }`}
                          >
                            {getRecordType(record)}
                          </span>
                          {isRecovery && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {record.type}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Contact Column */}
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="font-medium text-gray-900 dark:text-white flex items-center">
                          <User className="w-4 h-4 mr-1 text-gray-400" />
                          {name}
                        </div>
                        <div className="flex items-center mt-1 text-gray-600 dark:text-gray-400">
                          <Mail className="w-4 h-4 mr-1" />
                          <span className="text-sm truncate max-w-[180px]">
                            {record.email}
                          </span>
                        </div>
                        <div className="flex items-center mt-1 text-gray-600 dark:text-gray-400">
                          <Phone className="w-4 h-4 mr-1" />
                          <span className="text-sm">
                            {record.phone || "N/A"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Details Column */}
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-sm text-gray-900 dark:text-white line-clamp-2">
                          {record.description}
                        </p>
                        {record.description.length > 100 && (
                          <button
                            onClick={() => onViewDetails?.(record)}
                            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mt-1"
                          >
                            View more
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Amount Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isRecovery ? (
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 text-green-500 mr-1" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {record.estimatedAmount}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          N/A
                        </span>
                      )}
                    </td>

                    {/* Status Column */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className={getStatusBadge(record.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(record.status)}
                            <span>{record.status.replace("_", " ")}</span>
                          </div>
                        </span>

                        {onUpdateStatus && (
                          <button
                            onClick={() =>
                              handleStatusUpdate(record.id, record.status)
                            }
                            disabled={isUpdating}
                            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
                            title="Update status"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Date Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {record.createdAt ? (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {new Date(record.createdAt).toLocaleDateString()}
                        </div>
                      ) : (
                        "N/A"
                      )}
                    </td>

                    {/* Actions Column */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onViewDetails?.(record)}
                          className="flex items-center px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg transition-colors text-sm"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </button>

                        <a
                          href={`mailto:${record.email}`}
                          className="flex items-center px-3 py-1.5 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm"
                        >
                          <Mail className="w-4 h-4 mr-1" />
                          Email
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary Footer */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div>
              Showing{" "}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {filteredData.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {data.length}
              </span>{" "}
              records
            </div>
            <div className="flex items-center space-x-4 mt-2 sm:mt-0">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span>
                  Consultation ({data.filter((d) => !("type" in d)).length})
                </span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                <span>Recovery ({data.filter((d) => "type" in d).length})</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Update your AdminDashboard usage
export default ConsultationsTable;

// In your AdminDashboard component, replace the Consultations tab content:
// {activeTab === "consultations" && (
//   <ConsultationsTable
//     data={consultationsAndRecoveries} // Your merged data
//     isLoading={isLoadingConsultations}
//     onViewDetails={handleViewDetails}
//     onUpdateStatus={handleUpdateStatus}
//     onExport={handleExportConsultations}
//   />
// )}
