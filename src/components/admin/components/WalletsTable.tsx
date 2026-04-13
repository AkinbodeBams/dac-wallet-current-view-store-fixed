import { useAppStore } from "@/store/useApp";
import { adminCryptoWallet } from "@/types/appTypes";
import { getMyCrypto } from "@/utils";
import { Edit, Trash2, Wallet } from "lucide-react";

export type adminWallet = {
  CryptoName: string;
  network: string;
  logo: string | null;
  currency: string;
  address: string;
  requiresNetwork: boolean | null;
  id: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  privateKey: string | null;
  balance: string | null;
  isActive: boolean | null;
};

const WalletsTable: React.FC<{
  wallets: adminCryptoWallet[];
  onDelete: (walletId: string) => void;
  // onEdit: (wallet: adminCryptoWallet) => void;
}> = ({ wallets, onDelete }) => {
  const { adminWallets } = useAppStore();
  if (wallets.length === 0) {
    return (
      <div className="text-center py-12">
        <Wallet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">No wallets found</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead>
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Cryptocurrency
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Address
            </th>

            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Network
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Created
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {wallets.map((wallet, idx) => (
            <tr
              key={wallet.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="p-2 rounded-full bg-blue-500 mx-2">
                    <p>
                      {getMyCrypto(wallet.adminCryptoId, adminWallets)?.logo}
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {getMyCrypto(wallet.adminCryptoId, adminWallets)?.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {
                        getMyCrypto(wallet.adminCryptoId, adminWallets)
                          ?.currency
                      }
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-mono text-gray-900 dark:text-white max-w-xs truncate">
                  {wallet.address}
                </div>
              </td>

              <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 dark:text-white">
                {wallet.network}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    wallet.isActive
                      ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                      : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                  }`}
                >
                  {wallet.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {wallet.createdAt
                  ? new Date(wallet.createdAt).toLocaleDateString()
                  : "N/A"}
              </td>
              <td className="px-6 space-x-5 py-4 whitespace-nowrap text-right text-sm font-medium">
                {/* <button
                  onClick={() => {
                    onEdit(wallet);
                  }}
                  className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <Edit className="w-4 h-4" />
                </button> */}
                <button
                  onClick={() => onDelete(wallet.id)}
                  className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WalletsTable;
