import {
  Plus,
  Users,
  Wallet,
  BarChart3,
  Settings,
  Search,
  Filter,
  Mail,
  Save,
  Edit,
  X,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import CryptosTable from "./components/CryptosTable";
import StatCard from "./components/StatCard";
import WalletsTable from "./components/WalletsTable";
import useAdminDashboard from "./useAdminDashboard";
import { useEffect } from "react";

import Loading from "../Loading";
import { User } from "@/types";
import { consultations, recoveryRequest } from "@/types/appTypes";

const AdminDashboard: React.FC = () => {
  const {
    loadAdminData,
    isLoading,
    adminWallets,
    totalUsers,
    totalActiveWallets,
    totalCryptos,
    totalWallets,
    activeUsers,
    setActiveTab,
    activeTab,
    searchTerm,
    setSearchTerm,
    handleAddCrypto,
    filteredCryptos,
    handleDeleteCrypto,
    handleDeleteWallet,
    filteredWallets,
    filteredUsers,
    handleEditWallet,
    usersWithPendingTransactions,
  } = useAdminDashboard();

  // Load existing WhatsApp number on component mount
  useEffect(() => {
    loadAdminData();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  if (!adminWallets) {
    return;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Manage cryptocurrencies, wallets, users, and platform analytics
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {/* other header items */}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<Users className="w-6 h-6" />}
            title="Total Users"
            value={totalUsers}
            change={`${activeUsers} active`}
            color="blue"
          />
          <StatCard
            icon={<Wallet className="w-6 h-6" />}
            title="Total Wallets"
            value={totalWallets}
            change={`${totalActiveWallets} active`}
            color="green"
          />
          <StatCard
            icon={<BarChart3 className="w-6 h-6" />}
            title="Cryptocurrencies"
            value={totalCryptos}
            change="Supported assets"
            color="purple"
          />
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex -mb-px">
              {[
                { id: "cryptos", name: "Cryptocurrencies", icon: BarChart3 },
                { id: "wallets", name: "Wallets", icon: Wallet },
                { id: "users", name: "Users", icon: Users },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center px-6 py-4 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? "border-blue-500 text-blue-600 dark:text-blue-400"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300"
                  }`}
                >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.name}
                  {tab.name === "Users" && (
                    <span className="bg-red-700 p-1 rounded-2xl text-white ml-2">
                      {usersWithPendingTransactions.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Search Bar */}
          {activeTab !== "consultations" && (
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder={`Search ${activeTab}...`}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                {activeTab === "cryptos" && (
                  <button
                    onClick={handleAddCrypto}
                    className="flex items-center px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Crypto
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Content */}
          <div className="p-6">
            {activeTab === "cryptos" && (
              <CryptosTable
                cryptos={filteredCryptos}
                onDelete={handleDeleteCrypto}
              />
            )}

            {activeTab === "wallets" && (
              <WalletsTable
                wallets={filteredWallets}
                // onEdit={handleEditWallet}
                onDelete={handleDeleteWallet}
              />
            )}

            {activeTab === "users" && <UsersTable users={filteredUsers} />}
          </div>
        </div>
      </div>
    </div>
  );
};

const UsersTable: React.FC<{ users: User[] }> = ({ users }) => {
  const { handleSelectedUser } = useAdminDashboard();
  if (users.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">No users found</p>
      </div>
    );
  }

  return (
    <div className="w-full hidden md:block overflow-x-auto rounded-lg scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead>
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Username
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Joined
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {users.map((user) => {
            const pendingCount =
              user.transactions?.filter((us) => us.status !== "completed")
                .length || 0;

            return (
              <tr
                onClick={() => handleSelectedUser(user)}
                key={user.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
              >
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    <p>
                      {user.name || "N/A"}
                      {pendingCount > 0 && (
                        <span className="bg-red-700 p-1 rounded-2xl text-white ml-2">
                          {pendingCount}
                        </span>
                      )}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "N/A"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const ConsultationTable: React.FC<{ consultations: consultations[] }> = ({
  consultations,
}) => {
  const { handleSelectedConsultation } = useAdminDashboard();
  if (consultations.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">
          No Consultations found
        </p>
      </div>
    );
  }

  return (
    <div className="w-full hidden md:block overflow-x-auto rounded-lg scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead>
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Username
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Requested
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {consultations.map((con) => (
            <tr
              onClick={() => handleSelectedConsultation(con)}
              key={con.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {con.name || "N/A"}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.email}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.createdAt
                  ? new Date(con.createdAt).toLocaleDateString()
                  : "N/A"}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const RecoveryTable: React.FC<{ recovery: recoveryRequest[] }> = ({
  recovery,
}) => {
  const { handleSelectedRecovery } = useAdminDashboard();
  if (recovery.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">No Recovery found</p>
      </div>
    );
  }

  return (
    <div className="w-full hidden md:block overflow-x-auto rounded-lg scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead>
          <tr>
            <th className=" px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Full Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Amount
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {recovery.map((con) => (
            <tr
              onClick={() => handleSelectedRecovery(con)}
              key={con.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="capitalize text-sm font-medium text-gray-900 dark:text-white">
                  {`${con.firstName} ${con.lastName}` || "N/A"}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.email}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.estimatedAmount}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {con.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminDashboard;
