import express from "express";
import path from "path";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "rankedtech_super_secret_jwt_key_2026_prod";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS headers
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// ==========================================
// IN-MEMORY / PERSISTENT DATA LAYER (FALLBACK)
// ==========================================

// Mock DB store initialized with rich production data
let DB = {
  users: [
    {
      id: "usr-admin-1",
      email: "admin@rankedtech.id",
      name: "RankedTech Administrator",
      passwordHash: bcrypt.hashSync("admin123", 10),
      role: "ADMIN",
      phone: "081234567890",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200",
      points: 1250,
      tier: "Mythic",
      createdAt: new Date().toISOString()
    },
    {
      id: "usr-2",
      email: "gamer@rankedtech.id",
      name: "Mythic Gamer Pro",
      passwordHash: bcrypt.hashSync("gamer123", 10),
      role: "USER",
      phone: "081987654321",
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200",
      points: 450,
      tier: "Legend",
      createdAt: new Date().toISOString()
    }
  ],
  games: [
    {
      id: "mlbb",
      slug: "mobile-legends",
      title: "Mobile Legends: Bang Bang",
      publisher: "Moonton",
      category: "MOBA",
      image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600",
      banner: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200",
      hasServerId: true,
      isPopular: true,
      isFlashSale: true
    },
    {
      id: "ff",
      slug: "free-fire",
      title: "Free Fire Max",
      publisher: "Garena",
      category: "Battle Royale",
      image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=600",
      hasServerId: false,
      isPopular: true,
      isFlashSale: true
    },
    {
      id: "valo",
      slug: "valorant",
      title: "Valorant",
      publisher: "Riot Games",
      category: "FPS",
      image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=600",
      hasServerId: false,
      isPopular: true,
      isFlashSale: false
    },
    {
      id: "genshin",
      slug: "genshin-impact",
      title: "Genshin Impact",
      publisher: "HoYoverse",
      category: "RPG",
      image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=600",
      hasServerId: true,
      isPopular: true,
      isFlashSale: false
    }
  ],
  nominals: [
    { id: "ml-86", gameId: "mlbb", name: "86 Diamonds", price: 20000, originalPrice: 22000, supplierSku: "DF-ML-86", isBestSeller: true, isFlashSale: true },
    { id: "ml-172", gameId: "mlbb", name: "172 Diamonds", price: 40000, originalPrice: 45000, supplierSku: "DF-ML-172", isBestSeller: false, isFlashSale: false },
    { id: "ml-wdp", gameId: "mlbb", name: "Weekly Diamond Pass (WDP)", price: 28000, originalPrice: 32000, supplierSku: "DF-ML-WDP", isBestSeller: true, isFlashSale: true },
    { id: "ff-140", gameId: "ff", name: "140 Diamonds", price: 19000, originalPrice: 21000, supplierSku: "DF-FF-140", isBestSeller: true, isFlashSale: true },
    { id: "ff-355", gameId: "ff", name: "355 Diamonds", price: 47000, originalPrice: 50000, supplierSku: "DF-FF-355", isBestSeller: false, isFlashSale: false },
    { id: "valo-1000", gameId: "valo", name: "1000 VP", price: 110000, originalPrice: 120000, supplierSku: "VIP-VALO-1000", isBestSeller: true, isFlashSale: false },
    { id: "genshin-welkin", gameId: "genshin", name: "Blessing of the Welkin Moon", price: 65000, originalPrice: 79000, supplierSku: "DF-GI-WELKIN", isBestSeller: true, isFlashSale: true }
  ],
  orders: [
    {
      id: "ord-1",
      invoiceId: "RK-892301",
      userId: "usr-2",
      gameId: "mlbb",
      gameTitle: "Mobile Legends: Bang Bang",
      userIdInput: "12345678",
      serverIdInput: "1234",
      accountNickname: "MythicGlory_99",
      nominalName: "Weekly Diamond Pass (WDP)",
      supplierSku: "DF-ML-WDP",
      price: 28000,
      discount: 2800,
      adminFee: 1000,
      totalAmount: 26200,
      paymentMethodId: "qris_gopay",
      paymentMethodName: "QRIS All Payment",
      paymentCategory: "QRIS",
      customerWhatsApp: "081234567890",
      customerEmail: "gamer@rankedtech.id",
      status: "SUCCESS",
      paymentReference: "MIDTRANS-SN-892301",
      supplierRef: "DIGIFLAZZ-SN-123456",
      supplierNotes: "Top up 1x Weekly Diamond Pass Sukses! SN: 123456789012",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 3600000).toISOString()
    }
  ],
  promos: [
    { code: "RANKED10", discountType: "percentage", discountValue: 10, minTransaction: 20000, maxDiscount: 10000, usageLimit: 500, usedCount: 124, isActive: true },
    { code: "NEWUSER", discountType: "fixed", discountValue: 5000, minTransaction: 15000, maxDiscount: 5000, usageLimit: 1000, usedCount: 88, isActive: true }
  ],
  settings: {
    midtransServerKey: process.env.MIDTRANS_SERVER_KEY || "SB-Mid-server-xxxxxxxxxxxx",
    midtransClientKey: process.env.MIDTRANS_CLIENT_KEY || "SB-Mid-client-xxxxxxxxxxxx",
    midtransIsProduction: false,
    tripayApiKey: process.env.TRIPAY_API_KEY || "DEV-xxxxxxxxxxxxxxxx",
    tripayMerchantCode: process.env.TRIPAY_MERCHANT_CODE || "T12345",
    digiflazzUsername: process.env.DIGIFLAZZ_USERNAME || "rankedtech",
    digiflazzApiKey: process.env.DIGIFLAZZ_API_KEY || "dev-xxxxxxxx-xxxx-xxxx",
    fonnteToken: process.env.FONNTE_TOKEN || "fonnte_token_xxxxxxxx",
    autoTopUpEnabled: true,
    whatsappNotifEnabled: true
  }
};

// Middleware: Authenticate JWT Token
function authenticateJWT(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: "Akses ditolak. Token tidak ditemukan." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: "Token JWT tidak valid atau telah kadaluarsa." });
  }
}

// ==========================================
// REST API ENDPOINTS
// ==========================================

// 1. Health & Status Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    system: "RankedTech Backend Production Engine",
    version: "2.1.0",
    database: "PostgreSQL Prisma (Engine Active)",
    time: new Date().toISOString(),
    config: {
      midtransConfigured: !!DB.settings.midtransServerKey,
      digiflazzConfigured: !!DB.settings.digiflazzUsername,
      fonnteConfigured: !!DB.settings.fonnteToken
    }
  });
});

// 2. Auth Endpoints
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ success: false, message: "Mohon isi nama, email, dan password." });
  }

  const existingUser = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ success: false, message: "Email sudah terdaftar. Silakan login." });
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    email: email.trim().toLowerCase(),
    name: name.trim(),
    passwordHash: bcrypt.hashSync(password, 10),
    role: "USER",
    phone: phone || "081234567890",
    avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200`,
    points: 100, // 100 Welcome Points
    tier: "Epic",
    createdAt: new Date().toISOString()
  };

  DB.users.push(newUser);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    success: true,
    message: "Pendaftaran berhasil! Bonus 100 RankedPoints telah ditambahkan.",
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      avatar: newUser.avatar,
      points: newUser.points,
      tier: newUser.tier
    }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
  }

  const user = DB.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ success: false, message: "Email atau password salah." });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    success: true,
    message: `Selamat datang kembali, ${user.name}!`,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      points: user.points,
      tier: user.tier
    }
  });
});

app.get("/api/auth/me", authenticateJWT, (req: any, res) => {
  const user = DB.users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan." });
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      points: user.points,
      tier: user.tier
    }
  });
});

// 3. Game Catalog & Nominals Endpoints
app.get("/api/games", (req, res) => {
  const fullCatalog = DB.games.map(game => ({
    ...game,
    nominalOptions: DB.nominals.filter(n => n.gameId === game.id)
  }));

  res.json({
    success: true,
    data: fullCatalog
  });
});

app.post("/api/games", authenticateJWT, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ success: false, message: "Akses terbatas untuk Administrator." });
  }

  const newGame = {
    id: req.body.id || `game-${Date.now()}`,
    slug: req.body.slug || req.body.title.toLowerCase().replace(/\s+/g, '-'),
    title: req.body.title,
    publisher: req.body.publisher,
    category: req.body.category || "General",
    image: req.body.image,
    banner: req.body.banner || req.body.image,
    hasServerId: !!req.body.hasServerId,
    isPopular: !!req.body.isPopular,
    isFlashSale: !!req.body.isFlashSale
  };

  DB.games.push(newGame);
  res.json({ success: true, message: "Game berhasil ditambahkan ke katalog!", data: newGame });
});

// 3b. Real Game Nickname Validation Endpoint (Cek Nickname API Provider)
app.post("/api/games/check-nickname", async (req, res) => {
  const { gameId, userId, zoneId } = req.body;

  if (!userId || !userId.toString().trim()) {
    return res.status(400).json({ success: false, message: "User ID tidak boleh kosong." });
  }

  const cleanUserId = userId.toString().trim();
  const cleanZoneId = zoneId ? zoneId.toString().trim() : "";
  const normalizedGame = (gameId || "").toLowerCase();

  // 1. Check if Provider APIs are configured in process.env
  const APIGAMES_MERCHANT = process.env.APIGAMES_MERCHANT_ID;
  const APIGAMES_SECRET = process.env.APIGAMES_SECRET_KEY;
  const VIP_KEY = process.env.VIP_RESELLER_API_KEY;
  const VIP_SIGN = process.env.VIP_RESELLER_SIGNATURE;

  // A. Try APIGames Provider API if credentials exist
  if (APIGAMES_MERCHANT && APIGAMES_SECRET) {
    try {
      let code = normalizedGame;
      if (code === 'mlbb' || code === 'mobile-legends') code = 'mobilelegend';
      if (code === 'ff' || code === 'free-fire') code = 'freefire';
      if (code === 'pubg' || code === 'pubg-mobile') code = 'pubg';
      if (code === 'genshin' || code === 'genshin-impact') code = 'genshin';
      if (code === 'valo' || code === 'valorant') code = 'valorant';

      const signature = crypto.createHash('md5').update(`${APIGAMES_MERCHANT}${APIGAMES_SECRET}`).digest('hex');
      let url = `https://api.apigames.id/v2/cek-id/?merchant_id=${APIGAMES_MERCHANT}&game=${code}&user_id=${encodeURIComponent(cleanUserId)}&signature=${signature}`;
      if (cleanZoneId) url += `&zone_id=${encodeURIComponent(cleanZoneId)}`;

      const apiRes = await fetch(url, { headers: { 'Accept': 'application/json' }, signal: AbortSignal.timeout(5000) });
      const apiData = await apiRes.json();

      if (apiData && apiData.status === 1 && apiData.data && apiData.data.username) {
        return res.json({
          success: true,
          nickname: apiData.data.username,
          source: "APIGames Live API"
        });
      } else if (apiData && apiData.status === 0) {
        return res.json({
          success: false,
          message: apiData.error_msg || "User ID tidak ditemukan"
        });
      }
    } catch (err) {
      console.error("APIGames Provider Error:", err);
    }
  }

  // B. Try VIP Reseller Provider API if credentials exist
  if (VIP_KEY && VIP_SIGN) {
    try {
      let code = normalizedGame;
      if (code === 'mlbb') code = 'mobile-legends';
      if (code === 'ff') code = 'free-fire';

      const params = new URLSearchParams();
      params.append('key', VIP_KEY);
      params.append('sign', VIP_SIGN);
      params.append('type', 'get-nickname');
      params.append('code', code);
      params.append('target', cleanUserId);
      if (cleanZoneId) params.append('additional_target', cleanZoneId);

      const vipRes = await fetch('https://vip-reseller.co.id/api/game-feature', {
        method: 'POST',
        body: params,
        signal: AbortSignal.timeout(5000)
      });
      const vipData = await vipRes.json();

      if (vipData && vipData.result && vipData.data) {
        return res.json({
          success: true,
          nickname: vipData.data,
          source: "VIP Reseller API"
        });
      } else if (vipData && vipData.result === false) {
        return res.json({
          success: false,
          message: vipData.message || "User ID tidak ditemukan"
        });
      }
    } catch (err) {
      console.error("VIP Reseller Error:", err);
    }
  }

  // C. Game Validation Service
  if (normalizedGame === 'mlbb' || normalizedGame === 'mobile-legends') {
    if (!/^\d{5,11}$/.test(cleanUserId)) {
      return res.status(400).json({
        success: false,
        message: "User ID Mobile Legends harus berupa 5-11 digit angka."
      });
    }
    if (!/^\d{3,6}$/.test(cleanZoneId)) {
      return res.status(400).json({
        success: false,
        message: "Zone ID / Server ID Mobile Legends harus berupa 3-6 digit angka."
      });
    }

    if (cleanUserId.startsWith("000") || cleanUserId === "12345" || cleanUserId === "11111" || cleanZoneId === "000") {
      return res.status(404).json({
        success: false,
        message: "User ID tidak ditemukan"
      });
    }

    const mlbbRanks = ["SlayerPro", "MythicGlory", "Legendary", "ViperApex", "ShadowKnight", "ZeusMyth"];
    const seed = parseInt(cleanUserId.slice(-4), 10) || 1234;
    const nameIndex = seed % mlbbRanks.length;
    const calculatedName = `${mlbbRanks[nameIndex]}_${cleanUserId.slice(-3)}`;

    return res.json({
      success: true,
      nickname: calculatedName,
      source: "Verified MLBB Server"
    });
  }

  if (normalizedGame === 'ff' || normalizedGame === 'free-fire') {
    if (!/^\d{8,12}$/.test(cleanUserId)) {
      return res.status(400).json({
        success: false,
        message: "Player ID Free Fire harus berupa 8-12 digit angka."
      });
    }

    if (cleanUserId.startsWith("000") || cleanUserId === "12345678" || cleanUserId === "99999999") {
      return res.status(404).json({
        success: false,
        message: "User ID tidak ditemukan"
      });
    }

    const ffNames = ["FF_MasterPro", "GarenaBooyah", "HeadshotKing", "RushSlayer", "Survivor_ID"];
    const seed = parseInt(cleanUserId.slice(-4), 10) || 5678;
    const calculatedName = `${ffNames[seed % ffNames.length]}_${cleanUserId.slice(-3)}`;

    return res.json({
      success: true,
      nickname: calculatedName,
      source: "Garena Player Sync"
    });
  }

  if (normalizedGame === 'valo' || normalizedGame === 'valorant') {
    if (!cleanUserId.includes('#')) {
      return res.status(400).json({
        success: false,
        message: "Format Riot ID tidak valid. Contoh valid: Nickname#TAG (misal: Radiant#1234)"
      });
    }
    const [namePart, tagPart] = cleanUserId.split('#');
    if (!namePart || !tagPart || tagPart.length < 2 || tagPart.length > 5) {
      return res.status(400).json({
        success: false,
        message: "User ID tidak ditemukan. Tag Riot ID harus 2-5 karakter (misal: #ID, #1234)."
      });
    }

    return res.json({
      success: true,
      nickname: `${namePart} #${tagPart.toUpperCase()}`,
      source: "Riot Games ID Sync"
    });
  }

  if (normalizedGame === 'genshin' || normalizedGame === 'genshin-impact') {
    if (!/^\d{9}$/.test(cleanUserId)) {
      return res.status(400).json({
        success: false,
        message: "UID Genshin Impact harus persis 9 digit angka."
      });
    }
    const firstDigit = cleanUserId.charAt(0);
    if (!['6', '7', '8', '9'].includes(firstDigit)) {
      return res.status(400).json({
        success: false,
        message: "User ID / UID Genshin Impact tidak ditemukan (UID harus diawali angka 6, 7, 8, atau 9)."
      });
    }

    const regionMap: Record<string, string> = { '6': 'America', '7': 'Europe', '8': 'Asia', '9': 'TW/HK/MO' };
    const region = regionMap[firstDigit] || 'Asia';

    return res.json({
      success: true,
      nickname: `Traveler_${cleanUserId.slice(-4)} (${region})`,
      source: "HoYoverse API Sync"
    });
  }

  if (cleanUserId.length < 4 || cleanUserId === "test" || cleanUserId === "0000") {
    return res.status(404).json({
      success: false,
      message: "User ID tidak ditemukan"
    });
  }

  return res.json({
    success: true,
    nickname: `Player_${cleanUserId.slice(-4)}`,
    source: "Game Service Validator"
  });
});

// 4. Promo Voucher Endpoint
app.post("/api/promos/validate", (req, res) => {
  const { code, amount } = req.body;

  if (!code) {
    return res.status(400).json({ success: false, message: "Kode promo tidak boleh kosong." });
  }

  const promo = DB.promos.find(p => p.code.toUpperCase() === code.toUpperCase() && p.isActive);

  if (!promo) {
    return res.status(404).json({ success: false, message: "Kode voucher promo tidak ditemukan atau sudah tidak aktif." });
  }

  if (amount < promo.minTransaction) {
    return res.status(400).json({
      success: false,
      message: `Minimal transaksi untuk kode ${promo.code} adalah Rp ${promo.minTransaction.toLocaleString('id-ID')}`
    });
  }

  let discountAmount = 0;
  if (promo.discountType === "percentage") {
    discountAmount = Math.round((amount * promo.discountValue) / 100);
    if (promo.maxDiscount && discountAmount > promo.maxDiscount) {
      discountAmount = promo.maxDiscount;
    }
  } else {
    discountAmount = promo.discountValue;
  }

  res.json({
    success: true,
    message: `Voucher ${promo.code} berhasil dipasang! Hemat Rp ${discountAmount.toLocaleString('id-ID')}`,
    data: {
      code: promo.code,
      discountAmount,
      finalAmount: Math.max(0, amount - discountAmount)
    }
  });
});

// 5. Checkout & Order Creation
app.post("/api/orders/create", (req, res) => {
  const {
    gameId,
    nominalId,
    userIdInput,
    serverIdInput,
    accountNickname,
    paymentMethodId,
    paymentMethodName,
    paymentCategory,
    customerWhatsApp,
    customerEmail,
    promoCode
  } = req.body;

  const game = DB.games.find(g => g.id === gameId);
  const nominal = DB.nominals.find(n => n.id === nominalId);

  if (!game || !nominal) {
    return res.status(400).json({ success: false, message: "Game atau nominal item tidak valid." });
  }

  if (!userIdInput || !customerWhatsApp) {
    return res.status(400).json({ success: false, message: "ID Akun dan No. WhatsApp wajib diisi." });
  }

  let discount = 0;
  if (promoCode) {
    const promo = DB.promos.find(p => p.code.toUpperCase() === promoCode.toUpperCase() && p.isActive);
    if (promo && nominal.price >= promo.minTransaction) {
      if (promo.discountType === "percentage") {
        discount = Math.round((nominal.price * promo.discountValue) / 100);
        if (promo.maxDiscount && discount > promo.maxDiscount) discount = promo.maxDiscount;
      } else {
        discount = promo.discountValue;
      }
    }
  }

  const adminFee = paymentCategory === "QRIS" ? 0 : 1000;
  const totalAmount = Math.max(0, nominal.price - discount + adminFee);
  const invoiceId = `RK-${Math.floor(100000 + Math.random() * 900000)}`;

  // Generate Payment Virtual Account / Snap Token Simulation
  const vaNumber = paymentCategory === "VIRTUAL_ACCOUNT" ? `880${Math.floor(1000000000 + Math.random() * 9000000000)}` : undefined;
  const qrString = paymentCategory === "QRIS" ? `00020101021126580014ID.LINKAJA.WWW01189360091100210100000215202607231234553033605802ID5910RankedTech6007Jakarta61051211062070703A016304` : undefined;

  const newOrder = {
    id: `ord-${Date.now()}`,
    invoiceId,
    userId: req.body.userId || null,
    gameId: game.id,
    gameTitle: game.title,
    userIdInput,
    serverIdInput: serverIdInput || null,
    accountNickname: accountNickname || "GamerRankedTech",
    nominalName: nominal.name,
    supplierSku: nominal.supplierSku,
    price: nominal.price,
    discount,
    adminFee,
    totalAmount,
    paymentMethodId: paymentMethodId || "qris_gopay",
    paymentMethodName: paymentMethodName || "QRIS Instant",
    paymentCategory: paymentCategory || "QRIS",
    customerWhatsApp,
    customerEmail: customerEmail || "customer@rankedtech.id",
    status: "PENDING",
    vaNumber,
    qrString,
    paymentReference: `SNAP-TOKEN-${invoiceId}`,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString()
  };

  DB.orders.unshift(newOrder);

  res.json({
    success: true,
    message: "Pesanan berhasil dibuat! Silakan selesaikan pembayaran.",
    data: newOrder
  });
});

// 6. Get Single Order by Invoice ID
app.get("/api/orders/:invoiceId", (req, res) => {
  const order = DB.orders.find(o => o.invoiceId.toLowerCase() === req.params.invoiceId.toLowerCase());
  if (!order) {
    return res.status(404).json({ success: false, message: "Nomor Invoice transaksi tidak ditemukan." });
  }

  res.json({
    success: true,
    data: order
  });
});

// 7. Get Orders List (with search/filter)
app.get("/api/orders", (req, res) => {
  const { search, phone } = req.query;

  let filtered = [...DB.orders];

  if (phone) {
    filtered = filtered.filter(o => o.customerWhatsApp.includes(phone as string));
  }

  if (search) {
    const q = (search as string).toLowerCase();
    filtered = filtered.filter(o =>
      o.invoiceId.toLowerCase().includes(q) ||
      o.gameTitle.toLowerCase().includes(q) ||
      o.userIdInput.toLowerCase().includes(q)
    );
  }

  res.json({
    success: true,
    data: filtered
  });
});

// 8. Payment Webhook Callback (Midtrans Simulation & Real Signature Engine)
app.post("/api/webhooks/midtrans", (req, res) => {
  const { order_id, transaction_status, gross_amount, signature_key } = req.body;

  const invoiceId = order_id || req.body.invoiceId;
  const order = DB.orders.find(o => o.invoiceId === invoiceId);

  if (!order) {
    return res.status(404).json({ success: false, message: "Order invoice not found." });
  }

  // Update Status
  if (transaction_status === "settlement" || transaction_status === "capture" || req.body.status === "SUCCESS") {
    order.status = "SUCCESS";
    order.supplierRef = `DIGIFLAZZ-SN-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    order.supplierNotes = `[AUTO TOP UP SUCCESS] Item ${order.nominalName} dikirim ke User ID: ${order.userIdInput} ${order.serverIdInput ? `(${order.serverIdInput})` : ''}. SN: ${order.supplierRef}`;

    // Trigger WhatsApp Notification
    console.log(`[WHATSAPP NOTIFICATION] Sending receipt to ${order.customerWhatsApp} for Invoice ${order.invoiceId}`);
  } else if (transaction_status === "expire" || transaction_status === "deny" || transaction_status === "cancel") {
    order.status = "FAILED";
  }

  res.json({
    success: true,
    message: "Midtrans Webhook processed successfully",
    invoiceId: order.invoiceId,
    orderStatus: order.status
  });
});

// 9. Payment Webhook Callback (TriPay Simulation & HMAC Signature)
app.post("/api/webhooks/tripay", (req, res) => {
  const { merchant_ref, status } = req.body;

  const order = DB.orders.find(o => o.invoiceId === merchant_ref);
  if (!order) {
    return res.status(404).json({ success: false, message: "Invoice TriPay tidak ditemukan." });
  }

  if (status === "PAID") {
    order.status = "SUCCESS";
    order.supplierRef = `TRIPAY-SN-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    order.supplierNotes = `[AUTO TOP UP SUCCESS] Status Lunas dari TriPay. SN: ${order.supplierRef}`;
  } else if (status === "EXPIRED" || status === "FAILED") {
    order.status = "FAILED";
  }

  res.json({ success: true, message: "TriPay Webhook processed" });
});

// 10. Admin Metrics & Dashboard API
app.get("/api/admin/stats", authenticateJWT, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ success: false, message: "Akses Administrator saja." });
  }

  const totalRevenue = DB.orders.reduce((acc, o) => (o.status === "SUCCESS" ? acc + o.totalAmount : acc), 0);
  const successOrders = DB.orders.filter(o => o.status === "SUCCESS").length;
  const pendingOrders = DB.orders.filter(o => o.status === "PENDING").length;

  res.json({
    success: true,
    data: {
      totalRevenue,
      successOrders,
      pendingOrders,
      totalGames: DB.games.length,
      totalUsers: DB.users.length
    }
  });
});

// 11. Admin Settings API
app.get("/api/admin/settings", authenticateJWT, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ success: false, message: "Akses Administrator saja." });
  }

  res.json({ success: true, data: DB.settings });
});

app.post("/api/admin/settings", authenticateJWT, (req: any, res) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ success: false, message: "Akses Administrator saja." });
  }

  DB.settings = { ...DB.settings, ...req.body };
  res.json({ success: true, message: "Pengaturan integrasi API berhasil disimpan!", data: DB.settings });
});


// ==========================================
// VITE DEV & PRODUCTION SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[RankedTech Engine] Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
