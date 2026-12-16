# Missing Backend API Endpoints

## 1. Wallet & Coins
- `GET /api/wallet/balance` — Get user coin & gem balance
- `POST /api/wallet/topup` — Add/purchase coins
- `GET /api/wallet/transactions` — Coin transaction history

## 3. Gifts & Daily Rewards
- `GET /api/gift/list` — Available gifts catalog
- `POST /api/gift/send` — Send gift in a room or to a user (deduct coins + emit socket)
- `POST /api/gift/daily-claim` — Claim daily gift box reward

## 4. Rankings / Leaderboard
- `GET /api/rank/top` — Top 1 / daily / weekly user & room rankings

## 5. Shop, VIP & Benefits
- `GET /api/vip/status` — User VIP / Noble / Power Tier status
- `GET /api/shop/items` — Shop frames, badges, and items
- `POST /api/shop/buy` — Purchase shop item
- `GET /api/offers/list` — Offer Center & Mine Benefits

## 6. Casual Games (LudoKind, Chess, Domino, Jackaroo)
- `POST /api/game/create` — Create a game session
- `POST /api/game/join` — Join a game session
- `GET /api/game/:id` — Get live game state
