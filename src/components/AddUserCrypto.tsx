import { FC, useMemo, useState } from "react";
import WalletModalShell from "./WalletModalShell";
import { useAppStore } from "@/store/useApp";
import { Plus, ChevronDown, Search } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { adminCrypto } from "@/types/appTypes";
import { useNotificationStore } from "@/store/useNotificationStore";

const AddUserCrypto: FC = () => {
  const {
    showAddCrypto,
    setShowAddCrypto,
    adminWallets,
    userWallets,
    setWallets,
    loadWallets,
  } = useAppStore();

  const { user } = useAuth();
  const { showNotification } = useNotificationStore();

  const [search, setSearch] = useState("");
  const [selectedNetworks, setSelectedNetworks] = useState<
    Record<string, string>
  >({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const availableWallets = useMemo(() => {
    const addedPairs = new Set(
      userWallets.map((wallet) => {
        const symbol = String(wallet.currency || "")
          .trim()
          .toUpperCase();
        const network = String(wallet.network || "")
          .trim()
          .toUpperCase();
        return `${symbol}__${network}`;
      }),
    );

    return adminWallets
      .map((crypto) => {
        const symbol = String(crypto.identifier || "")
          .trim()
          .toUpperCase();
        const cryptoWallets = crypto.wallets || [];

        // if crypto has only one network, hide it if that exact crypto already exists
        if (cryptoWallets.length <= 1) {
          const alreadyAdded = userWallets.some(
            (wallet) =>
              String(wallet.currency || "")
                .trim()
                .toUpperCase() === symbol,
          );

          if (alreadyAdded) return null;

          return crypto;
        }

        // multi-network crypto: keep only networks not yet added
        const remainingWallets = cryptoWallets.filter((wallet) => {
          const network = String(wallet.network || "")
            .trim()
            .toUpperCase();
          return !addedPairs.has(`${symbol}__${network}`);
        });

        if (remainingWallets.length === 0) return null;

        return {
          ...crypto,
          wallets: remainingWallets,
        };
      })
      .filter(Boolean) as typeof adminWallets;
  }, [adminWallets, userWallets]);

  const filteredWallets = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return availableWallets;

    return availableWallets.filter((crypto) => {
      const identifier = crypto.identifier?.toLowerCase() || "";
      const name = crypto.name?.toLowerCase() || "";
      const networks =
        crypto.wallets?.map((wallet) => wallet.network?.toLowerCase() || "") ||
        [];

      return (
        identifier.includes(query) ||
        name.includes(query) ||
        networks.some((network) => network.includes(query))
      );
    });
  }, [availableWallets, search]);

  const handleNetworkChange = (cryptoId: string, network: string) => {
    setSelectedNetworks((prev) => ({
      ...prev,
      [cryptoId]: network,
    }));

    setErrors((prev) => ({
      ...prev,
      [cryptoId]: "",
    }));
  };

  async function handleAddCrypto(selectedCrypto: adminCrypto) {
    if (!user?.id) return;

    const cryptoId = selectedCrypto.id;
    const cryptoWallets = selectedCrypto.wallets || [];

    let selectedNetwork = selectedNetworks[cryptoId] || "";

    if (!selectedNetwork && cryptoWallets.length === 1) {
      selectedNetwork = cryptoWallets[0].network;
    }

    if (!selectedNetwork && cryptoWallets.length > 1) {
      setErrors((prev) => ({
        ...prev,
        [cryptoId]: "Please choose a network",
      }));
      return;
    }

    const matchedAdminWallet =
      cryptoWallets.find((wallet) => wallet.network === selectedNetwork) ||
      cryptoWallets[0];

    const payload = {
      userId: user.id,
      cryptoName: selectedCrypto.name,
      address: matchedAdminWallet?.address || "",
      network: selectedNetwork || matchedAdminWallet?.network || "",
      privateKey: "",
      currency: selectedCrypto.identifier,
      logo: selectedCrypto.logo,
    };

    try {
      setSubmittingId(cryptoId);

      const response = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData?.error || "Failed to add wallet");
      }

      // optimistic local update using REAL user wallets
      if (resData?.data) {
        setWallets([...userWallets, resData.data]);
      }

      // safer refresh from server so HomeView gets the correct full wallet list
      await loadWallets(user.id);

      showNotification({
        type: "success",
        message: `${selectedCrypto.name} wallet added`,
      });

      setShowAddCrypto(false);
    } catch (error) {
      console.error("Error adding crypto:", error);

      showNotification({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to add wallet",
      });
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <WalletModalShell
      isOpen={showAddCrypto}
      onClose={() => setShowAddCrypto(false)}
      title="Add asset"
      subtitle="Choose a coin and select the network you want to use."
      maxWidthClassName="max-w-lg"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by asset name, symbol, or network"
            className="h-11 w-full rounded-2xl border border-border bg-background pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-primary"
          />
        </div>

        {availableWallets.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface-soft px-4 py-5 text-sm text-muted">
            All available assets have already been added to this wallet.
          </div>
        ) : filteredWallets.length === 0 ? (
          <div className="rounded-3xl border border-border bg-surface-soft px-4 py-5 text-sm text-muted">
            No assets match your search.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredWallets.map((crypto) => {
              const cryptoWallets = crypto.wallets || [];
              const hasMultiple = cryptoWallets.length > 1;
              const hasOne = cryptoWallets.length === 1;
              const currentNetwork = selectedNetworks[crypto.id] || "";

              return (
                <div
                  key={crypto.id}
                  className="rounded-3xl border border-border bg-surface-soft p-4 transition duration-200 hover:border-primary/30 hover:bg-surface"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background text-2xl shadow-sm">
                        {crypto.logo}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-foreground">
                          {crypto.identifier}
                        </p>
                        <p className="truncate text-sm text-muted">
                          {crypto.name}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddCrypto(crypto)}
                      disabled={
                        submittingId === crypto.id ||
                        (hasMultiple && !currentNetwork)
                      }
                      className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-medium transition ${
                        !hasMultiple || currentNetwork
                          ? "bg-primary text-white hover:opacity-90 active:scale-[0.98]"
                          : "cursor-not-allowed bg-muted text-muted-foreground"
                      }`}
                    >
                      <Plus size={16} />
                      {submittingId === crypto.id ? "Adding..." : "Add"}
                    </button>
                  </div>

                  {hasMultiple && (
                    <div className="mt-4">
                      <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-muted">
                        Network
                      </label>

                      <div className="relative">
                        <select
                          value={currentNetwork}
                          onChange={(e) =>
                            handleNetworkChange(crypto.id, e.target.value)
                          }
                          className={`w-full appearance-none rounded-2xl border px-4 py-3 pr-10 text-sm outline-none transition ${
                            errors[crypto.id]
                              ? "border-red-500"
                              : "border-border focus:border-primary"
                          } bg-background text-foreground`}
                        >
                          <option value="" disabled>
                            Choose network
                          </option>

                          {cryptoWallets.map((wallet) => (
                            <option key={wallet.id} value={wallet.network}>
                              {wallet.network}
                            </option>
                          ))}
                        </select>

                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                        />
                      </div>

                      {errors[crypto.id] && (
                        <p className="mt-2 text-xs text-red-500">
                          {errors[crypto.id]}
                        </p>
                      )}
                    </div>
                  )}

                  {hasOne && (
                    <div className="mt-4">
                      <p className="mb-1 text-xs uppercase tracking-wide text-muted">
                        Network
                      </p>
                      <div className="rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground">
                        {cryptoWallets[0].network}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </WalletModalShell>
  );
};

export default AddUserCrypto;
