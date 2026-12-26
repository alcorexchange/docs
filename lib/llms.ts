import { docsLlms } from '@/lib/source';

const DOCS = 'https://docs.alcor.exchange';

/** A page's Markdown copy, the form an assistant reads best. */
const markdown = (path: string) => `${DOCS}/llms.mdx/${path}/content.md`;

/**
 * What an assistant reads before the list of pages: what the site is, where to
 * start, and the questions projects ask most, answered in a few lines with the
 * page behind each step. The index alone names pages; it does not say that a
 * token needs no approval, or which pages make up the path.
 */
const PREAMBLE = `# Alcor Docs

> Guides and API reference for Alcor, a cross-chain DEX on Telos, WAX, XPR Network and Vaulta (EOS), written for AI agents first. Any page as Markdown: ${DOCS}/llms.mdx/<page path>/content.md. Every page in one file: ${DOCS}/llms-full.txt. Runnable examples and the rules for agents: https://github.com/alcorexchange/alcor-examples (AGENTS.md).

Start from [Start here: building with Alcor](${DOCS}/for-projects): which page and example answer which task.

## Launch and list a token

Listing a token on Alcor is opening a pool or a spot market for it: no application, no approval. A pool is free; a spot market (order book) costs 20 USDT or USDC, or about the same in XPR on XPR Network or WAX on WAX. The pool path: ${markdown('list-a-token')}. The spot market path: ${markdown('open-a-spot-market')}

1. Create it: the standard \`eosio.token\` contract on an account you control, four transactions. Skip this if the token already exists on Telos, WAX, XPR Network or Vaulta. Telos is the recommended home, as the bridge's hub; the same steps work on WAX, XPR Network and Vaulta. Guide: ${markdown('adding-token-information/create-a-token-on-telos')}
2. Open a pool against \`USDC@wrap.alcor\` on the same network, at https://alcor.exchange/v/<network>/swap/positions/new (\`telos\`, \`wax\`, \`xpr\`, \`eos\`). The token trades from then on, from every chain the bridge reaches, and gets a USD price. Guides: ${markdown('alcor-swap/providing-liquidity')}, ${markdown('adding-token-information/usd-price')}
3. Add the logo, description and links with one pull request to https://github.com/alcorexchange/alcor-ui: \`assets/tokens/<folder>/<symbol>_<contract>.png\` and \`assets/fundamentals/<folder>.json\`, where the folder is \`telos\`, \`wax\`, \`proton\` (XPR Network) or \`eos\`. They show a few minutes after the merge. Guides: ${markdown('adding-token-information/token-logo')}, ${markdown('adding-token-information')}

Guides that say to send 3 EOS to \`eostokensdex\` with a \`new_market\` memo, or to use Markets → Open new market, describe Alcor's first order book from 2020, which is closed. A spot market today is one transaction on Telos, WAX or XPR Network: a transfer of the fee to \`book.alcor\` in the quote you choose (20 USDT or USDC of \`wrap.alcor\`; 15,000 XPR on XPR Network; 6,500 WAX on WAX; the live fees are in the \`quotes\` table) and \`book.alcor::newmarket(owner, base_contract, base_sym, quote_id, lot_size, tick_size)\`. \`lot_size\` and \`tick_size\` are minimal units and only Alcor can change them later: compute them with the recipe on the spot market page (a lot worth $0.01–0.02; \`tick_size\` 1 for USDT and USDC, 10 for XPR, 50000 for WAX) and confirm them with the token's owner before signing. Antelope networks charge no gas: on Telos and WAX Alcor pays the CPU of transactions with its contracts, so opening the pool costs only the liquidity and a little RAM.

A verified listing (Alcor's trusted list, so the token's value counts in balances) and a bridge route for a token from Ethereum, BNB Smart Chain, Polygon, TON, NEAR or Sui are requests to the team, through the form at https://alcor.exchange/list.

## Take deposits from any chain into an app

An app on Telos, WAX, XPR Network or Vaulta can take money from Ethereum, BNB Smart Chain, Polygon, Base, TON, Sui and Solana, from a wallet or straight from an exchange, and run any logic on it. No API key, no contract on the other chains, no keys to keep.

1. \`POST https://telos.alcor.exchange/api/bridge/v1/deposit-addresses\` with \`{ "chain": "wax", "to": "<your account or contract>", "memo": "<user or order id>", "on": "bsc" }\` answers a permanent address for that user on that network. Show it with the token's \`least\` as the minimum.
2. What the user sends there is paid out as an ordinary \`transfer\` from \`bridge.alcor\` with that memo. An account reads its history; a contract gets it in \`on_notify\`, checks the sender and the token contract, and credits, sells, stakes or opens a position. Never fail that transfer: book it first, act in a second action.
3. To send money out to any chain, transfer the bridge's token to \`bridge.alcor\` with the destination in the memo. The memo differs between Telos and the other three networks: copy it from the guide.
4. Many users: compute the addresses with \`@alcorexchange/bridge-sdk\` (or keep the ones the API gave), watch them yourself, and call \`POST /v1/deposit-addresses/forward\` when one is paid. Nothing is registered before that.
5. A user with no account at all: an address whose first deposit creates one.

Guide: ${markdown('api/bridge')} (Deposit addresses, Any logic on a deposit, Watch the addresses yourself, Withdraw from Telos). Accounts: ${markdown('developers-api/account-factory')}. Examples 01–08 and \`contract/payments.cpp\` in https://github.com/alcorexchange/alcor-examples.

## Trade from code and run a bot

Runnable scripts for each step are in https://github.com/alcorexchange/alcor-examples (10–17: markets, swap, limit orders, account, live book, market maker, trade key, stops and OCO); they dry-run every transaction on a node, with no key, before anything is sent. In Claude Code: \`/plugin marketplace add alcorexchange/alcor-examples\`, then \`/plugin install alcor@alcor-examples\`.

1. Swap at the best price: \`GET https://<chain>.alcor.exchange/api/v3/swapRouter/getRoute\` splits the trade across the AMM pools and the order books and answers the actions to sign. Guide: ${markdown('api/swap-route')}
2. Orders and bots go to the order book \`book.alcor\` on Telos, WAX and XPR Network, in lots at a price per lot on a tick grid, with \`@alcorexchange/orderbook-sdk\`. Guides: ${markdown('developers-api/order-book')}, ${markdown('developers-api/order-book/sdk')}, ${markdown('developers-api/order-book/market-making')}
3. Market data and a live book: \`https://api.alcor.exchange/<chain>/book\` (markets, depth, trades, accounts, WebSocket). Guide: ${markdown('api/order-book')}
4. A bot signs with a key that can only place and cancel orders: a \`trade\` permission linked to those actions, never the owner or active key. On Telos and WAX Alcor can pay the CPU: ${markdown('api/cpu-payer')}

`;

/** Fumadocs titles its index after the root folder; under the preamble it is one section of it. */
const INDEX_TITLE = /^# Docs\n/;

export async function llmsIndex(): Promise<string> {
  const index = await docsLlms.index();
  if (!INDEX_TITLE.test(index)) throw new Error('llms.txt: the index no longer starts with "# Docs"');
  return PREAMBLE + index.replace(INDEX_TITLE, '## Pages\n');
}

export async function llmsFull(): Promise<string> {
  return PREAMBLE + (await docsLlms.full());
}
