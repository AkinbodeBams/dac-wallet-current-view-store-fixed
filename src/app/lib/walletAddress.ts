export type WalletAddressValidationResult = {
  valid: boolean;
  message: string;
};

const BTC_LEGACY_OR_SEGWIT = /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{20,87}$/i;
const ETH_LIKE = /^0x[a-fA-F0-9]{40}$/;
const TRX = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
const SOL = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const XRP = /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/;
const LTC = /^(ltc1|[LM3])[a-km-zA-HJ-NP-Z1-9]{20,87}$/i;
const DOGE = /^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/;
const BCH_CASHADDR = /^(bitcoincash:)?(q|p)[a-z0-9]{41}$/i;
const BCH_LEGACY = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
const TON = /^(EQ|UQ)[A-Za-z0-9_-]{46,60}$/;

function normalizeSymbol(symbol?: string | null) {
  return String(symbol || "").trim().toUpperCase();
}

function normalizeNetwork(network?: string | null) {
  return String(network || "").trim().toUpperCase();
}

export function validateWalletAddress(
  address: string,
  symbol?: string | null,
  network?: string | null,
): WalletAddressValidationResult {
  const value = String(address || "").trim();
  const coin = normalizeSymbol(symbol);
  const chain = normalizeNetwork(network);

  if (!value) {
    return { valid: false, message: "Enter a recipient address." };
  }

  if (coin === "USDT" || coin === "USDC") {
    if (chain.includes("TRON") || chain === "TRC20") {
      return TRX.test(value)
        ? { valid: true, message: "Valid TRON address format." }
        : { valid: false, message: "Enter a valid TRON (TRC20) address." };
    }

    if (
      chain.includes("ETH") ||
      chain.includes("ERC20") ||
      chain.includes("BSC") ||
      chain.includes("BNB") ||
      chain.includes("POLYGON") ||
      chain.includes("MATIC") ||
      chain.includes("ARBITRUM") ||
      chain.includes("OPTIMISM") ||
      chain.includes("BASE") ||
      chain.includes("AVALANCHE") ||
      chain.includes("C-CHAIN")
    ) {
      return ETH_LIKE.test(value)
        ? { valid: true, message: "Valid EVM address format." }
        : { valid: false, message: "Enter a valid EVM wallet address." };
    }
  }

  switch (coin) {
    case "BTC":
      return BTC_LEGACY_OR_SEGWIT.test(value)
        ? { valid: true, message: "Valid Bitcoin address format." }
        : { valid: false, message: "Enter a valid Bitcoin address." };

    case "BCH":
      return BCH_CASHADDR.test(value) || BCH_LEGACY.test(value)
        ? { valid: true, message: "Valid Bitcoin Cash address format." }
        : {
            valid: false,
            message: "Enter a valid Bitcoin Cash address (CashAddr or legacy).",
          };

    case "ETH":
    case "BNB":
    case "MATIC":
      return ETH_LIKE.test(value)
        ? { valid: true, message: "Valid wallet address format." }
        : { valid: false, message: "Enter a valid EVM wallet address." };

    case "AVAX":
      if (chain.includes("C-CHAIN") || chain.includes("CCHAIN")) {
        return ETH_LIKE.test(value)
          ? { valid: true, message: "Valid Avalanche C-Chain address." }
          : { valid: false, message: "Enter a valid Avalanche C-Chain address." };
      }
      return {
        valid: false,
        message: "Only Avalanche C-Chain format is supported here.",
      };

    case "TRX":
      return TRX.test(value)
        ? { valid: true, message: "Valid TRON address format." }
        : { valid: false, message: "Enter a valid TRON address." };

    case "SOL":
      return SOL.test(value)
        ? { valid: true, message: "Valid Solana address format." }
        : { valid: false, message: "Enter a valid Solana address." };

    case "XRP":
      return XRP.test(value)
        ? { valid: true, message: "Valid XRP address format." }
        : { valid: false, message: "Enter a valid XRP address." };

    case "LTC":
      return LTC.test(value)
        ? { valid: true, message: "Valid Litecoin address format." }
        : { valid: false, message: "Enter a valid Litecoin address." };

    case "DOGE":
      return DOGE.test(value)
        ? { valid: true, message: "Valid Dogecoin address format." }
        : { valid: false, message: "Enter a valid Dogecoin address." };

    case "TON":
      return TON.test(value)
        ? { valid: true, message: "Valid TON address format." }
        : { valid: false, message: "Enter a valid TON address." };

    default:
      return {
        valid: value.length >= 20,
        message:
          value.length >= 20
            ? "Address format looks acceptable."
            : "Recipient address looks too short.",
      };
  }
}
